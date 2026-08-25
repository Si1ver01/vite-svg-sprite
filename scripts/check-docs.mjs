import { existsSync } from 'node:fs';
const required = [
  'README.md',
  'LICENSE',
  'CONTRIBUTING.md',
  'SECURITY.md',
  'CHANGELOG.md',
  'RELEASE_NOTES.md',
  'docs/getting-started.md',
  'docs/api.md',
  'docs/architecture.md',
  'docs/configuration.md',
  'docs/hmr.md',
  'docs/privacy.md',
  'docs/security.md',
  'docs/troubleshooting.md',
];
const missing = required.filter((file) => !existsSync(file));
if (missing.length) {
  console.error(
    JSON.stringify({ level: 'ERROR', event: 'docs-missing-files', missing }),
  );
  process.exit(1);
}
console.log(
  JSON.stringify({
    level: 'INFO',
    event: 'docs-check-passed',
    files: required,
  }),
);
