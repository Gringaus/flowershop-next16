type LogLevel = 'debug' | 'info' | 'warn' | 'error';

class Logger {
  private isDev = process.env.NODE_ENV === 'development';

  private format(level: LogLevel, message: string, data?: unknown) {
    const timestamp = new Date().toISOString();
    const prefix = `[${timestamp}] [${level.toUpperCase()}]`;
    return { prefix, message, data };
  }

  debug(message: string, data?: unknown) {
    if (this.isDev) {
      const { prefix, message: msg } = this.format('debug', message, data);
      console.log(`${prefix} ${msg}`, data);
    }
  }

  info(message: string, data?: unknown) {
    const { prefix, message: msg } = this.format('info', message, data);
    console.log(`${prefix} ${msg}`, data);
  }

  warn(message: string, data?: unknown) {
    const { prefix, message: msg } = this.format('warn', message, data);
    console.warn(`${prefix} ${msg}`, data);
  }

  error(message: string, error?: unknown) {
    const { prefix, message: msg } = this.format('error', message);
    console.error(`${prefix} ${msg}`, error instanceof Error ? error.message : error);
  }
}

export const logger = new Logger();
