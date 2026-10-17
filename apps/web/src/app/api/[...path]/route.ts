import { NextRequest, NextResponse } from 'next/server';
const allowed = new Set(['health', 'statistics/preview', 'chat', 'chat/reset', 'submissions']);
async function proxy(req: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const path = (await context.params).path.join('/');
  if (!allowed.has(path)) return NextResponse.json({detail:'Not found'}, {status:404});
  const origin = req.headers.get('origin');
  const localOrigins = ['http://localhost:3000', 'http://127.0.0.1:3000'];
  if (origin && (!localOrigins.includes(origin) || new URL(origin).host !== req.headers.get('host'))) return NextResponse.json({detail:'Origin not allowed'}, {status:403});
  try {
    const response = await fetch(`${process.env.BACKEND_BASE_URL || 'http://127.0.0.1:8000'}/api/v1/${path}`, {
      method:req.method, headers:{'Content-Type':'application/json', 'Cookie':req.headers.get('cookie') || ''},
      body:req.method === 'POST' ? await req.text() : undefined, cache:'no-store', signal:AbortSignal.timeout(path === 'chat' ? 65000 : 10000)
    });
    const result = NextResponse.json(await response.json(), {status:response.status});
    const cookie = response.headers.get('set-cookie');
    if (cookie) result.headers.set('set-cookie', cookie);
    return result;
  } catch { return NextResponse.json({detail:'学習サーバーに接続できません。起動状態を確認して、もう一度お試しください。'}, {status:503}); }
}
export {proxy as GET, proxy as POST};
