import { Socket } from "socket.io";
export interface Session {
  clientId: string;
  token: string; 
  createdAt: number;
}
