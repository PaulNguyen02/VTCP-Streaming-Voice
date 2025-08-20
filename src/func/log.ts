import * as fs from 'fs';
import * as path from 'path';
import { ConsoleLogger, Injectable, Scope } from '@nestjs/common';
import { cleanOldLogs } from './clean-log';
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
    cleanOldLogs(this.logDir, 7);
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
