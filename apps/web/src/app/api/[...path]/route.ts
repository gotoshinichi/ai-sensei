import { NextRequest, NextResponse } from 'next/server';
const allowed = new Set(['ready', 'health', 'statistics/preview', 'chat', 'writing-feedback', 'chat/reset', 'submissions', 'auth/me', 'auth/login', 'auth/callback', 'auth/logout']);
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
    const query = path === 'auth/callback' ? req.nextUrl.search : '';
    const response = await fetch(`${process.env.BACKEND_BASE_URL || 'http://127.0.0.1:8000'}/api/v1/${path}${query}`, {
      method:req.method, headers, redirect:'manual',
      body:req.method === 'POST' ? await req.text() : undefined, cache:'no-store', signal:AbortSignal.timeout((path === 'chat' || path === 'writing-feedback') ? 65000 : 45000)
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
