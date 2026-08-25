import { describe, expect, it } from 'vitest';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { normalizeSvg } from '../src/core/normalize.js';
import { iconName } from '../src/core/naming.js';
describe('sprite core', () => {
  it('normalizes safe SVG and preserves viewBox', () => {
    const result = normalizeSvg(
      '<?xml version="1.0"?><svg viewBox="0 0 10 10"><path d="M0 0"/></svg>',
      'icon.svg',
    );
    expect(result.viewBox).toBe('0 0 10 10');
    expect(result.body).toContain('<path');
  });
  it('rejects scripts and creates stable names', () => {
    expect(() =>
      normalizeSvg('<svg><script>alert(1)</script></svg>', 'bad.svg'),
    ).toThrowError(/Unsafe/);
    expect(iconName('/tmp/ArrowLeft.svg')).toBe('arrow-left');
  });
  it('rejects external references and oversized inputs', async () => {
    expect(() =>
      normalizeSvg(
        '<svg><use href="https://example.com/a.svg#x"/></svg>',
        'external.svg',
      ),
    ).toThrowError(/Unsafe/);
    expect(() =>
      normalizeSvg(
        '<svg><path style="fill:url(https://example.com/fill)"/></svg>',
        'style.svg',
      ),
    ).toThrowError(/Unsafe/);
    const { buildSprite } = await import('../src/core/build-sprite.js');
    const root = await mkdtemp(join(tmpdir(), 'svg-limit-'));
    const file = join(root, 'large.svg');
    await writeFile(file, '<svg><path d="M0 0"/></svg>');
    await expect(
      buildSprite({ roots: [root], maxFileBytes: 4 }, [file]),
    ).rejects.toMatchObject({ code: 'FILE_TOO_LARGE' });
  });
});
