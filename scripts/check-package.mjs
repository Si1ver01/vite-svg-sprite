import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const manifest = JSON.parse(readFileSync('package.json', 'utf8'));
const required = [
  'dist/index.js',
  'dist/index.cjs',
  'dist/index.d.ts',
  'README.md',
  'LICENSE',
];
const missing = required.filter((file) => !existsSync(file));
if (missing.length) {
  console.error(
    JSON.stringify({ level: 'ERROR', event: 'package-missing-files', missing }),
  );
  process.exit(1);
}
const cache = mkdtempSync(join(tmpdir(), 'vite-svg-sprite-pack-'));
const packed = spawnSync('npm', ['pack', '--dry-run', '--json'], {
  encoding: 'utf8',
  shell: false,
  env: {
    ...process.env,
    NPM_CONFIG_CACHE: cache,
    npm_config_audit: 'false',
    npm_config_fund: 'false',
  },
});
if (packed.status !== 0) {
  console.error(
    JSON.stringify({
      level: 'ERROR',
      event: 'npm-pack-failed',
      status: packed.status,
      stderr: packed.stderr.trim().slice(0, 1000),
    }),
  );
  process.exit(packed.status ?? 1);
}
const report = JSON.parse(packed.stdout)[0];
const forbidden = report.files
  .map(({ path }) => path)
  .filter(
    (path) =>
      path.startsWith('src/') || path.startsWith('tests/') || path === '.env',
  );
if (forbidden.length) {
  console.error(
    JSON.stringify({
      level: 'ERROR',
      event: 'package-forbidden-files',
      forbidden,
    }),
  );
  process.exit(1);
}
for (const [mode, args] of [
  ['esm', ['--input-type=module', '--eval', "import('./dist/index.js')"]],
  ['cjs', ['--eval', "require('./dist/index.cjs')"]],
]) {
  const result = spawnSync(process.execPath, args, {
    encoding: 'utf8',
    shell: false,
  });
  if (result.status !== 0) {
    console.error(
      JSON.stringify({
        level: 'ERROR',
        event: 'consumer-import-failed',
        mode,
        status: result.status,
      }),
    );
    process.exit(1);
  }
}
const consumer = mkdtempSync(join(tmpdir(), 'vite-svg-sprite-consumer-'));
mkdirSync(join(consumer, 'node_modules'));
symlinkSync(
  process.cwd(),
  join(consumer, 'node_modules', manifest.name),
  'dir',
);
writeFileSync(
  join(consumer, 'index.ts'),
  '/// <reference types="vite-svg-sprite/types" />\nimport type { IconName } from "virtual:vite-svg-sprite/types";\nconst icon: IconName = "check";\nvoid icon;\n',
);
writeFileSync(
  join(consumer, 'tsconfig.json'),
  JSON.stringify({
    compilerOptions: {
      strict: true,
      module: 'NodeNext',
      moduleResolution: 'NodeNext',
      skipLibCheck: true,
    },
    files: ['index.ts'],
  }),
);
const typecheck = spawnSync(
  join(process.cwd(), 'node_modules/.bin/tsc'),
  ['--noEmit', '-p', join(consumer, 'tsconfig.json')],
  { cwd: consumer, encoding: 'utf8', shell: false },
);
if (typecheck.status !== 0) {
  console.error(
    JSON.stringify({
      level: 'ERROR',
      event: 'consumer-typecheck-failed',
      status: typecheck.status,
      stderr: typecheck.stderr.trim().slice(0, 1000),
    }),
  );
  process.exit(1);
}
console.log(
  JSON.stringify({
    level: 'INFO',
    event: 'package-contract-passed',
    package: manifest.name,
    version: manifest.version,
    fileCount: report.files.length,
  }),
);
