import {
  ConnectedSocket,
  OnGatewayConnection, 
  OnGatewayDisconnect,
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  WebSocketServer,
} from '@nestjs/websockets';
import * as base64 from 'base64-js';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Socket } from 'socket.io';
import { Server } from 'socket.io';
import { SerialPort } from 'serialport';
import { SERIAL_PORT, BAUD_RATE } from 'src/constant/config';
import { Status } from 'src/enums/status';
import { FileLogger } from 'src/func/log';
import { conflict, 
  writeCompleted, 
  notFoundSerial, 
  decodeError,
  listCom3, 
  serialWriteFailed 
} from 'src/constant/message';
@WebSocketGateway({cors: {origin: '*'}})
export class AudioGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;
  private serial: SerialPort;
  private micActive = false;
  private connectedClient: Socket | null = null;
  private activeSessionClientId: string | null = null; 
  private micOwnerId: string | null = null;
  private logger: FileLogger;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.logger = new FileLogger();
    this.serial = new SerialPort({
      path: SERIAL_PORT, 
      baudRate: BAUD_RATE
    });
    this.serial.on(Status.ERROR, (err) => {
      this.logger.LoggingStat(Status.ERROR, notFoundSerial, err.message);
    });
    this.listAvailableSerialPorts();
  }

  async listAvailableSerialPorts() {
    try {
      const ports = await SerialPort.list();
      this.logger.LoggingStat(Status.INFO, listCom3 , '');
      ports.forEach(port => {
        this.logger.LoggingStat(
          Status.INFO, 
          listCom3, 
          `- ${port.path} | ${port.manufacturer || Status.UNKNOW}`
        );
      });
    } catch (err) {
      console.error(err);
    }
  }

  async handleConnection(client: Socket) {
    if (this.activeSessionClientId && this.activeSessionClientId !== client.id) {
      client.emit(Status.CONFLICT, { reason: conflict });
      setTimeout(() => client.disconnect(true), 0);
      return;
    }

    if (!this.activeSessionClientId) {
      const token = this.jwtService.sign(
        { sessionId: client.id, createdAt: Date.now() },
        {
          secret: this.configService.get<string>('JWT_SECRET'),
          expiresIn: '1h',
        }
      );
      client.emit(Status.SESSION, { session: token });
      this.activeSessionClientId = client.id;
    }
  }
  
  async handleDisconnect(client: Socket) {
    if (this.connectedClient?.id === client.id) {
      this.connectedClient = null;
    }
  }
  
  @SubscribeMessage(Status.ON)
  handleMicOn(
    @ConnectedSocket() client: Socket,
    @MessageBody() message: { type: string; data: string }
  ) {
    if (client.id !== this.activeSessionClientId) {
      client.emit(Status.CONFLICT, { reason: conflict });
      return;
    }
    if (!this.micOwnerId) {
      this.micOwnerId = client.id;
    }
    if (client.id !== this.micOwnerId) {
      client.emit(Status.CONFLICT, { reason: conflict });
      return;
    }
    try{
      const chunk = base64.toByteArray(message.data);
      if (!this.micActive) {
        this.micActive = true;
      }
      this.serial.write(chunk, (err) => {
        this.logger.LoggingStat(
          Status.ERROR, 
          serialWriteFailed, 
          err ? err.message : writeCompleted
        );
      });
      //console.log(`Client ${client.id} gửi chunk, độ dài: ${chunk.length}`);
    }catch (err) {
      this.logger.LoggingStat(Status.ERROR, decodeError, err.message);
    }
  }

  @SubscribeMessage(Status.OFF)
  handleMicOff() {
    if (this.micActive) {
      this.micActive = false;
    }
  }
}
