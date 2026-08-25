import { SpriteDiagnostic } from './types.js';
export function normalizeSvg(
  source: string,
  filePath: string,
): { body: string; viewBox?: string } {
  if (!/<svg(?:\s|>)/i.test(source))
    throw new SpriteDiagnostic(
      'MALFORMED_SVG',
      'SVG root is missing',
      filePath,
    );
  if (
    /<(?:script|foreignObject|iframe|object|embed|audio|video)\b/i.test(
      source,
    ) ||
    /\son[a-z]+\s*=/i.test(source) ||
    /(?:href|xlink:href)\s*=\s*["'](?:https?:|javascript:|data:)/i.test(
      source,
    ) ||
    /url\(\s*["']?(?:https?:|javascript:|data:)/i.test(source)
  )
    throw new SpriteDiagnostic(
      'UNSAFE_SVG',
      'Unsafe SVG content detected',
      filePath,
    );
  const open = source.match(/<svg\b([^>]*)>/i);
  const viewBox = open?.[1]?.match(/\bviewBox\s*=\s*["']([^"']+)["']/i)?.[1];
  let body = source
    .replace(/^[\s\S]*?<svg\b[^>]*>/i, '')
    .replace(/<\/svg>\s*$/i, '');
  body = body
    .replace(/<\?xml[^>]*>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .replace(/\s+xmlns(?::\w+)?\s*=\s*["'][^"']+["']/gi, '')
    .trim();
  return { body, ...(viewBox ? { viewBox } : {}) };
}
