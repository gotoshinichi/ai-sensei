import './check-node-version.mjs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
if (process.env.APP_ENV !== 'production' || process.env.AUTH_ENABLED !== 'true' || !process.env.APP_URL?.startsWith('https://')) {
  throw new Error('Production requires APP_ENV=production, AUTH_ENABLED=true and HTTPS APP_URL.');
}
const children = [
  spawn(process.env.PYTHON || 'python', ['-m','uvicorn','app.main:app','--host','127.0.0.1','--port','8000','--no-access-log'], {cwd:root+'apps/api',stdio:'inherit'}),
  spawn(process.execPath,[root+'apps/web/node_modules/next/dist/bin/next','start','--hostname','0.0.0.0','--port',process.env.PORT || '10000'], {cwd:root+'apps/web',stdio:'inherit'}),
];
let stopping = false;
function stop(code=0){if(stopping)return;stopping=true;children.forEach(c=>c.kill());process.exitCode=code;}
children.forEach(c=>{c.on('error',()=>stop(1));c.on('exit',code=>stop(code ?? 1));});
process.on('SIGINT',()=>stop());process.on('SIGTERM',()=>stop());
