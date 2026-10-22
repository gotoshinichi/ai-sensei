import './check-node-version.mjs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const children = [
  spawn(process.env.PYTHON || 'python', ['-m', 'uvicorn', 'app.main:app', '--host', '127.0.0.1', '--port', '8000'], { cwd: root + 'apps/api', stdio: 'inherit', env: { ...process.env, APP_ENV: 'local' } }),
  spawn(process.execPath, [root + 'apps/web/node_modules/next/dist/bin/next', 'dev', '--hostname', '127.0.0.1'], { cwd: root + 'apps/web', stdio: 'inherit' }),
];
let stopping = false;
function stop(code = 0) { if (stopping) return; stopping = true; children.forEach(c => c.kill()); process.exitCode = code; }
children.forEach(c => { c.on('error', e => { console.error(e.message); stop(1); }); c.on('exit', code => stop(code ?? 0)); });
process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());
