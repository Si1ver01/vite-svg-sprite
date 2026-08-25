import {
  mkdir,
  mkdtemp,
  readFile,
  realpath,
  unlink,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { build as viteBuild } from 'vite';
import { viteSvgSprite } from '../src/index.js';
describe('viteSvgSprite', () => {
  it('loads virtual module data and emits deterministic sprite', async () => {
    const root = await mkdtemp(join(tmpdir(), 'svg-sprite-'));
    const icons = join(root, 'icons');
    await mkdir(icons);
    await writeFile(
      join(icons, 'check.svg'),
      '<svg viewBox="0 0 1 1"><path d="M0 0"/></svg>',
    );
    const plugin = viteSvgSprite({ roots: [icons] });
    const hooks = plugin as any;
    await hooks.buildStart.call({});
    const loaded = hooks.load('\0virtual:vite-svg-sprite');
    expect(loaded).toContain('check');
    const emitted: unknown[] = [];
    await hooks.generateBundle.call({
      emitFile: (asset: unknown) => emitted.push(asset),
    });
    expect(emitted).toHaveLength(1);
  });
  it('serves the sprite in dev and emits it in a real Vite build', async () => {
    const root = await realpath(
      await mkdtemp(join(tmpdir(), 'svg-sprite-vite-')),
    );
    const icons = join(root, 'icons');
    await mkdir(icons);
    await writeFile(
      join(icons, 'star.svg'),
      '<svg viewBox="0 0 1 1"><path d="M0 0"/></svg>',
    );
    await writeFile(
      join(root, 'index.html'),
      '<script type="module" src="/main.js"></script>',
    );
    await writeFile(
      join(root, 'main.js'),
      "import { spriteUrl } from 'virtual:vite-svg-sprite'; console.log(spriteUrl);",
    );
    const options = { roots: [icons] };
    await viteBuild({
      root,
      logLevel: 'silent',
      plugins: [viteSvgSprite(options)],
      build: { write: false },
    });
    expect(
      await readFile(join(root, 'vite-svg-sprite.generated.d.ts'), 'utf8'),
    ).toContain('"star": true');
    const devPlugin = viteSvgSprite(options) as any;
    await devPlugin.buildStart.call({});
    let middleware: any;
    devPlugin.configureServer({
      middlewares: {
        use: (handler: any) => {
          middleware = handler;
        },
      },
    });
    let body = '';
    middleware(
      { url: '/sprite.svg' },
      {
        setHeader() {},
        end(value: string) {
          body = value;
        },
      },
      () => undefined,
    );
    expect(body).toContain('id="star"');
  });
  it('rebuilds and invalidates the virtual module after SVG changes', async () => {
    const root = await mkdtemp(join(tmpdir(), 'svg-hmr-'));
    const file = join(root, 'add.svg');
    await writeFile(file, '<svg><path d="M0 0"/></svg>');
    const plugin = viteSvgSprite({ roots: [root] }) as any;
    await plugin.buildStart.call({});
    const module = {};
    let invalidated = false;
    await plugin.handleHotUpdate({
      file,
      server: {
        moduleGraph: {
          getModuleById: () => module,
          invalidateModule: () => {
            invalidated = true;
          },
        },
      },
    });
    expect(invalidated).toBe(true);
    await unlink(file);
    await plugin.handleHotUpdate({
      file,
      server: {
        moduleGraph: {
          getModuleById: () => undefined,
          invalidateModule: () => undefined,
        },
      },
    });
  });
});
