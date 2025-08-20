import * as fs from 'fs';
import * as path from 'path';
import { ConsoleLogger, Injectable, Scope } from '@nestjs/common';
/*import { Logger } from '@nestjs/common';
import { Status } from 'src/enums/status';
import { cleanOldLogs } from './clean-log';
export async function LoggingStat( isError: boolean, location: string, message: string) 
{
    const logDir = path.join(__dirname, '../../log');
    if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
    }
    const date = new Date();
    const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
    const logFile = path.join(logDir, `${dateStr}.log`);
    const time = new Date().toISOString();
    const level = isError ? Status.ERROR : Status.INFO;
    const line = `[${level}] ${time}: ${location ? `[${location}] ` : ''}${message}\n`;
    fs.promises.appendFile(logFile, line, 'utf8');
    if (isError) {
        Logger.error(message, location);
    } else {
        Logger.log(message, location);
    }
    cleanOldLogs(logDir, 7);
}*/
@Injectable({ scope: Scope.TRANSIENT })
export class FileLogger extends ConsoleLogger {
  private logDir = path.join(__dirname, '../../log');
  private logFile = '';

  constructor(context?: string) {
    super(context ?? 'AppLogger');

    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }

    const date = new Date().toISOString().split('T')[0].replace(/-/g, '');
    this.logFile = path.join(this.logDir, `${date}.log`);
  }

  async LoggingStat(level: string, message: any, context?: string) {
    const time = new Date().toISOString();
    const line = `[${level}] ${time}: ${context ? `[${context}] ` : ''}${message}\n`;
    await fs.promises.appendFile(this.logFile, line, 'utf8');
  }

  log(message: any, context?: string) {
    super.log(message, context);
    this.LoggingStat('INFO', message, context);
  }

  error(message: any, stack?: string, context?: string) {
    super.error(message, stack, context);
    this.LoggingStat('ERROR', message, context);
  }

  warn(message: any, context?: string) {
    super.warn(message, context);
    this.LoggingStat('WARN', message, context);
  }

  debug(message: any, context?: string) {
    super.debug(message, context);
    this.LoggingStat('DEBUG', message, context);
  }

  verbose(message: any, context?: string) {
    super.verbose(message, context);
    this.LoggingStat('VERBOSE', message, context);
  }
}
