export type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';
const weights: Record<LogLevel, number> = {
  DEBUG: 10,
  INFO: 20,
  WARN: 30,
  ERROR: 40,
};
export interface Logger {
  debug(event: string, context?: Record<string, unknown>): void;
  info(event: string, context?: Record<string, unknown>): void;
  warn(event: string, context?: Record<string, unknown>): void;
  error(event: string, context?: Record<string, unknown>): void;
}
export function createLogger(level = process.env.LOG_LEVEL ?? 'INFO'): Logger {
  const threshold = weights[level.toUpperCase() as LogLevel] ?? weights.INFO;
  const emit =
    (name: LogLevel) => (event: string, context?: Record<string, unknown>) => {
      if (weights[name] < threshold) return;
      const payload = JSON.stringify({ level: name, event, ...context });
      (name === 'ERROR' ? console.error : console.log)(payload);
    };
  return {
    debug: emit('DEBUG'),
    info: emit('INFO'),
    warn: emit('WARN'),
    error: emit('ERROR'),
  };
}
