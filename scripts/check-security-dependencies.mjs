import { readFileSync } from 'node:fs';
const lock = readFileSync('package-lock.json', 'utf8');
const forbidden = ['http://registry.npmjs.org', 'resolved": "git+http:'];
const findings = forbidden.filter((value) => lock.includes(value));
if (findings.length) {
  console.error(
    JSON.stringify({
      level: 'ERROR',
      event: 'unsafe-lockfile-source',
      findings,
    }),
  );
  process.exit(1);
}
console.log(
  JSON.stringify({
    level: 'INFO',
    event: 'security-check-passed',
    checks: forbidden.length,
  }),
);
