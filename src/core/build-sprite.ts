import { readFile } from 'node:fs/promises';
import { resolve, relative, extname } from 'node:path';
import { iconName } from './naming.js';
import { normalizeSvg } from './normalize.js';
import {
  SpriteDiagnostic,
  type SpriteBuild,
  type SpriteOptions,
} from './types.js';
import type { Logger } from '../logger.js';
export async function buildSprite(
  options: SpriteOptions,
  files: string[],
  logger?: Logger,
): Promise<SpriteBuild> {
  if (options.roots.length === 0)
    throw new SpriteDiagnostic(
      'EMPTY_ROOTS',
      'At least one SVG root is required',
    );
  const seen = new Set<string>();
  const icons = [];
  for (const file of [...files].sort()) {
    if (extname(file).toLowerCase() !== '.svg') continue;
    const name = iconName(file, logger);
    if (seen.has(name))
      throw new SpriteDiagnostic(
        'DUPLICATE_NAME',
        `Duplicate icon name: ${name}`,
        file,
      );
    seen.add(name);
    const source = await readFile(file, 'utf8');
    if (
      options.maxFileBytes &&
      Buffer.byteLength(source) > options.maxFileBytes
    )
      throw new SpriteDiagnostic(
        'FILE_TOO_LARGE',
        'SVG exceeds configured limit',
        file,
      );
    const normalized = normalizeSvg(source, file);
    const symbolId = options.symbolId?.(name, file) ?? name;
    icons.push({
      name,
      symbolId,
      filePath: relative(resolve(options.roots[0] ?? '.'), resolve(file)),
      ...(normalized.viewBox ? { viewBox: normalized.viewBox } : {}),
      body: normalized.body,
    });
  }
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden"><defs>${icons.map((icon) => `<symbol id="${escapeXml(icon.symbolId)}"${icon.viewBox ? ` viewBox="${escapeXml(icon.viewBox)}"` : ''}>${icon.body}</symbol>`).join('')}</defs></svg>`;
  const iconNames = icons.map(({ name }) => name);
  const declarations = `export type IconName = ${iconNames.length ? iconNames.map((name) => JSON.stringify(name)).join(' | ') : 'never'};\nexport declare const iconNames: readonly IconName[];\nexport declare const spriteUrl: string;\n`;
  logger?.info('sprite-built', { iconCount: icons.length });
  return {
    markup,
    icons: icons.map(({ body: _body, ...icon }) => icon),
    iconNames,
    declarations,
  };
}
function escapeXml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (char) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&apos;',
      })[char] ?? char,
  );
}
