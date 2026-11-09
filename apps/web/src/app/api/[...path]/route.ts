import { NextRequest, NextResponse } from 'next/server';
const allowed = new Set(['ready', 'health', 'statistics/preview', 'chat', 'writing-feedback', 'workbook/feedback', 'chat/reset', 'chat/open', 'audio/transcribe', 'audio/speech', 'submissions', 'auth/me', 'auth/login', 'auth/callback', 'auth/logout']);
async function proxy(req: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const path = (await context.params).path.join('/');
  if (!allowed.has(path)) return NextResponse.json({detail:'Not found'}, {status:404});
  const origin = req.headers.get('origin');
  const appOrigin = process.env.APP_URL?.replace(/\/$/, '');
  const localOrigins = ['http://localhost:3000', 'http://127.0.0.1:3000'];
  const validOrigin = appOrigin ? origin === appOrigin : !!origin && localOrigins.includes(origin) && new URL(origin).host === req.headers.get('host');
  if ((origin && !validOrigin) || (process.env.APP_ENV === 'production' && req.method === 'POST' && !validOrigin)) return NextResponse.json({detail:'Origin not allowed'}, {status:403});
  try {
    const headers: Record<string,string> = {'Content-Type':'application/json', 'Cookie':req.headers.get('cookie') || ''};
    if (origin) headers.Origin = origin;
    const query = (path === 'auth/callback' || path === 'audio/transcribe') ? req.nextUrl.search : '';
    let body: Uint8Array | undefined;
    if (req.method === 'POST') {
      const limit = path === 'audio/transcribe' ? 10 * 1024 * 1024 : 64 * 1024;
      const reader = req.body?.getReader();
      const chunks: Uint8Array[] = [];
      let size = 0;
      if (reader) {
        let timedOut = false;
        const uploadTimer = setTimeout(() => { timedOut = true; void reader.cancel(); }, 15000);
        try {
        while (true) {
          const next = await reader.read();
          if (next.done) break;
          size += next.value.byteLength;
          if (size > limit) { await reader.cancel(); return NextResponse.json({detail:'送信データが大きすぎます。'}, {status:413}); }
          chunks.push(next.value);
        }
        if (timedOut) return NextResponse.json({detail:'送信がタイムアウトしました。'}, {status:408});
        } finally { clearTimeout(uploadTimer); }
      }
      body = new Uint8Array(size);
      let offset = 0;
      for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.byteLength; }
    }
    if (path === 'audio/transcribe') headers['Content-Type'] = req.headers.get('content-type') || '';
    const response = await fetch(`${process.env.BACKEND_BASE_URL || 'http://127.0.0.1:8000'}/api/v1/${path}${query}`, {
      method:req.method, headers, redirect:'manual',
      body:body as BodyInit | undefined, cache:'no-store', signal:AbortSignal.timeout((path === 'chat' || path === 'writing-feedback' || path === 'workbook/feedback' || path.startsWith('audio/')) ? 65000 : 45000)
    });
    const result = new NextResponse(await response.arrayBuffer(), {status:response.status});
    for (const name of ['content-type','location']) {
      const value = response.headers.get(name);
      if (value) result.headers.set(name, value);
    }
    for (const cookie of response.headers.getSetCookie()) result.headers.append('set-cookie', cookie);
    result.headers.set('Cache-Control', 'no-store');
    result.headers.set('Referrer-Policy', 'no-referrer');
    return result;
  } catch { return NextResponse.json({detail:'学習サーバーに接続できません。起動状態を確認して、もう一度お試しください。'}, {status:503}); }
}
export {proxy as GET, proxy as POST};
