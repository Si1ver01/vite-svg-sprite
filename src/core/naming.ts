import { basename, extname } from 'node:path';
import type { Logger } from '../logger.js';
export function iconName(filePath: string, logger?: Logger): string {
  const raw = basename(filePath, extname(filePath));
  const name =
    raw
      .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase() || 'icon';
  logger?.debug('icon-name-created', { file: basename(filePath), name });
  return name;
}
