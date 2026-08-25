import { spawnSync } from 'node:child_process';
const [, , stage, ...tokens] = process.argv;
const level = (process.env.LOG_LEVEL ?? 'INFO').toUpperCase();
const log = (name, context = {}) => {
  if (name === 'DEBUG' && level !== 'DEBUG') return;
  const line = JSON.stringify({ level: name, stage, ...context });
  (name === 'ERROR' ? console.error : console.log)(line);
};
if (!stage || tokens.length === 0) process.exit(2);
const commands = [[]];
for (const token of tokens) {
  if (token === ':::') commands.push([]);
  else commands.at(-1).push(token);
}
for (const [index, [command, ...args]] of commands.entries()) {
  if (!command) process.exit(2);
  const startedAt = Date.now();
  log('DEBUG', { event: 'command-start', command, index });
  const result = spawnSync(command, args, { stdio: 'inherit', shell: false });
  log(result.status === 0 ? 'INFO' : 'ERROR', {
    event: 'command-complete',
    command,
    index,
    status: result.status,
    durationMs: Date.now() - startedAt,
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
