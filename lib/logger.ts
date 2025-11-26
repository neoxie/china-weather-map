// Next.js 推荐的日志工具
// 替代 console.log/error/warn，提供结构化、环境感知的日志记录

import { LogLevel, LogEntry } from '@/types';

class Logger {
  private isDevelopment: boolean;

  constructor() {
    this.isDevelopment = process.env.NODE_ENV === 'development';
  }

  private formatLog(entry: LogEntry): string {
    if (this.isDevelopment) {
      // 开发环境：美化的格式
      const contextStr = entry.context ? ` ${JSON.stringify(entry.context, null, 2)}` : '';
      return `[${entry.timestamp}] ${entry.level.toUpperCase()}: ${entry.message}${contextStr}`;
    } else {
      // 生产环境：JSON格式，便于日志聚合
      return JSON.stringify(entry);
    }
  }

  private log(level: LogLevel, message: string, context?: Record<string, unknown>): void {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
    };

    const formattedLog = this.formatLog(entry);

    // 根据日志级别选择合适的console方法
    switch (level) {
      case 'debug':
        if (this.isDevelopment) {
          console.debug(formattedLog);
        }
        break;
      case 'info':
        console.info(formattedLog);
        break;
      case 'warn':
        console.warn(formattedLog);
        break;
      case 'error':
        console.error(formattedLog);
        break;
    }
  }

  debug(message: string, context?: Record<string, unknown>): void {
    this.log('debug', message, context);
  }

  info(message: string, context?: Record<string, unknown>): void {
    this.log('info', message, context);
  }

  warn(message: string, context?: Record<string, unknown>): void {
    this.log('warn', message, context);
  }

  error(message: string, context?: Record<string, unknown>): void {
    this.log('error', message, context);
  }

  // API请求专用日志方法
  apiRequest(method: string, url: string, context?: Record<string, unknown>): void {
    this.info(`API Request: ${method} ${url}`, {
      type: 'api_request',
      method,
      url,
      ...context,
    });
  }

  // API响应专用日志方法
  apiResponse(method: string, url: string, statusCode: number, duration?: number, context?: Record<string, unknown>): void {
    this.info(`API Response: ${method} ${url} - ${statusCode}`, {
      type: 'api_response',
      method,
      url,
      statusCode,
      duration,
      ...context,
    });
  }

  // API错误专用日志方法
  apiError(method: string, url: string, error: Error | string, statusCode?: number, context?: Record<string, unknown>): void {
    this.error(`API Error: ${method} ${url}`, {
      type: 'api_error',
      method,
      url,
      statusCode,
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      ...context,
    });
  }
}

// 创建单例实例
const logger = new Logger();

export default logger;