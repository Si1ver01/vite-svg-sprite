import { createFilter, type Plugin, type ResolvedConfig } from 'vite';
import { writeFile } from 'node:fs/promises';
import { resolve, relative } from 'node:path';
import { glob } from 'tinyglobby';
import { buildSprite } from '../core/build-sprite.js';
import type { SpriteOptions, SpriteBuild } from '../core/types.js';
import { createLogger } from '../logger.js';
export const VIRTUAL_ID = 'virtual:vite-svg-sprite';
const RESOLVED_ID = `\0${VIRTUAL_ID}`;
export function viteSvgSprite(options: SpriteOptions): Plugin {
  const logger = createLogger();
  let config: ResolvedConfig;
  let build: SpriteBuild = {
    markup: '',
    icons: [],
    iconNames: [],
    declarations: '',
  };
  const filter = createFilter(options.include ?? ['**/*.svg'], options.exclude);
  const collect = async () => {
    const files = await glob(
      options.roots.map((root) => `${root}/**/*.svg`),
      { cwd: process.cwd(), absolute: true, ignore: options.exclude },
    );
    build = await buildSprite(
      options,
      files.filter((file) => filter(file)),
      logger,
    );
    if (config && options.typesOutput !== false) {
      const output = resolve(
        config.root,
        options.typesOutput ?? 'vite-svg-sprite.generated.d.ts',
      );
      if (relative(config.root, output).startsWith('..'))
        throw new Error('typesOutput must stay inside the Vite root');
      await writeFile(output, build.declarations, 'utf8');
      logger.debug('types-written', {
        file: relative(config.root, output),
        iconCount: build.iconNames.length,
      });
    }
  };
  return {
    name: 'vite-svg-sprite',
    enforce: 'post',
    configResolved(value) {
      config = value;
      logger.debug('config-resolved', { root: value.root, base: value.base });
    },
    async buildStart() {
      await collect();
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const pathname = request.url?.split('?')[0];
        const asset = `/${(options.output ?? 'sprite.svg').replace(/^\//, '')}`;
        if (pathname === asset) {
          response.statusCode = 200;
          response.setHeader('Content-Type', 'image/svg+xml');
          response.end(build.markup);
          logger.debug('dev-asset-served', { asset });
          return;
        }
        next();
      });
    },
    resolveId(id) {
      if (id === VIRTUAL_ID || id === `${VIRTUAL_ID}/types`)
        return id === VIRTUAL_ID ? RESOLVED_ID : `${RESOLVED_ID}/types`;
    },
    load(id) {
      if (id === RESOLVED_ID)
        return `export const spriteUrl = ${JSON.stringify(`${config?.base ?? '/'}${options.output ?? 'sprite.svg'}`)}; export const iconNames = ${JSON.stringify(build.iconNames)};`;
      if (id === `${RESOLVED_ID}/types`)
        return `export const iconNames = ${JSON.stringify(build.iconNames)}; export const spriteUrl = ${JSON.stringify(`${config?.base ?? '/'}${options.output ?? 'sprite.svg'}`)};`;
    },
    async generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: options.output ?? 'sprite.svg',
        source: build.markup,
      });
    },
    async handleHotUpdate(ctx) {
      if (ctx.file.toLowerCase().endsWith('.svg')) {
        await collect();
        const module = ctx.server.moduleGraph.getModuleById(RESOLVED_ID);
        if (module) ctx.server.moduleGraph.invalidateModule(module);
        return [];
      }
      return undefined;
    },
  };
}
