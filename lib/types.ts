// 项目共享类型定义

// 日志相关类型
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
}

// Re-export weather and map types from dedicated modules
export type { OpenWeatherResponse, ForecastDay, WeatherData } from '@/types/weather';
export type { City, Province } from '@/types/map';