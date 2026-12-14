import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
// Resolve bundled runtimes from this file, not the terminal's PATH or cwd.
const pinnedNode = readFileSync(join(root, '.nvmrc'), 'utf8').trim();
const localNode = join(root, '.local', `node-${pinnedNode}`, process.platform === 'win32' ? 'node.exe' : 'bin/node');
const node = existsSync(localNode) ? localNode : process.execPath;
const localPython = join(root, '.venv', process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python');
const python = process.env.PYTHON || (existsSync(localPython) ? localPython : 'python');
const versionCheck = spawnSync(node, [join(root, 'scripts/check-node-version.mjs')], { stdio: 'inherit' });
if (versionCheck.error) console.error(versionCheck.error.message);
if (versionCheck.status !== 0) process.exit(versionCheck.status || 1);
console.log(`Development Node.js: ${node}`);
console.log(`Development Python: ${python}`);
// Validate runtime selection without starting servers or occupying ports.
if (process.argv.includes('--check')) {
  const check = spawnSync(python, ['-m', 'uvicorn', '--version'], { stdio: 'inherit' });
  if (check.error) console.error(check.error.message);
  process.exit(check.status ?? 1);
}
const children = [
  spawn(python, ['-m', 'uvicorn', 'app.main:app', '--host', '127.0.0.1', '--port', '8000'], { cwd: root + 'apps/api', stdio: 'inherit', env: { ...process.env, APP_ENV: 'local' } }),
  spawn(node, [root + 'apps/web/node_modules/next/dist/bin/next', 'dev', '--hostname', '127.0.0.1'], { cwd: root + 'apps/web', stdio: 'inherit' }),
];
let stopping = false;
function stop(code = 0) { if (stopping) return; stopping = true; children.forEach(c => c.kill()); process.exitCode = code; }
children.forEach(c => { c.on('error', e => { console.error(e.message); stop(1); }); c.on('exit', code => stop(code ?? 0)); });
process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());
