'use client';
import ContentParagraph from '@/components/ContentText';

import { useEffect, useState } from 'react';

type Identity = { enabled: boolean; authenticated: boolean; email: string | null; expires_at?: number | null };
export default function AuthGate({children}:{children:React.ReactNode}) {
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function check() {
    try {
      const response = await fetch('/api/auth/me', {cache:'no-store'});
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (data.enabled && !data.authenticated) window.dispatchEvent(new Event('sensei-auth-ended'));
      setIdentity(data);
    } catch { setError('サーバーに接続できません。少し待ってから再読み込みしてください。'); }
  }
  useEffect(() => {
    const reason = new URLSearchParams(window.location.search).get('auth_error');
    if (reason) {
      setError(reason === 'denied' ? 'このGoogleアカウントは利用対象に登録されていません。管理者に確認してください。' : 'ログインを完了できませんでした。もう一度お試しください。');
      window.history.replaceState({}, '', '/');
    }
    void check();
    const refresh = () => void check();
    window.addEventListener('focus', refresh);
    const timer = setInterval(refresh, 60000);
    return () => { window.removeEventListener('focus', refresh); clearInterval(timer); };
  }, []);
  useEffect(() => {
    const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('sensei-auth') : null;
    if (channel) channel.onmessage = () => {
      window.dispatchEvent(new Event('sensei-auth-ended'));
      setIdentity(previous => previous ? {...previous, authenticated:false} : previous);
    };
    return () => channel?.close();
  }, []);
  useEffect(() => {
    if (!identity?.expires_at) return;
    const timer = setTimeout(() => {
      window.dispatchEvent(new Event('sensei-auth-ended'));
      setIdentity(previous => previous ? {...previous, authenticated:false} : previous);
    }, Math.max(0, identity.expires_at * 1000 - Date.now()));
    return () => clearTimeout(timer);
  }, [identity?.expires_at]);
  async function logout() {
    window.dispatchEvent(new Event('sensei-auth-ended'));
    if (typeof BroadcastChannel === 'function') {
      const channel = new BroadcastChannel('sensei-auth'); channel.postMessage('logout'); channel.close();
    }
    setBusy(true);
    try {
      const response = await fetch('/api/auth/logout', {method:'POST'});
      if (!response.ok) throw new Error();
      window.location.replace('/');
    } catch { setError('ログアウトできませんでした。もう一度お試しください。'); setBusy(false); }
  }
  if (identity && (!identity.enabled || identity.authenticated)) return <>
    {identity.enabled && <div className="account-bar"><span>{identity.email}</span><button onClick={logout} disabled={busy}>ログアウト</button>{error && <span role="alert">{error}</span>}</div>}
    {children}
  </>;
  return <main className="login-screen"><section className="login-card">
    <span className="login-mark" aria-hidden="true">✧</span><p className="eyebrow">まなびのアトリエ</p>
    <h1>「なるほど！」への<br/>入り口。</h1><ContentParagraph>身近な数のひみつを、AI先生といっしょに。<br/>登録されたGoogleアカウントでログインしてください。</ContentParagraph>
    {error && <ContentParagraph className="error" role="alert">{error}</ContentParagraph>}
    {!identity ? <><p>接続を確認しています…</p>{error && <button className="primary" onClick={()=>window.location.reload()}>再読み込み</button>}</> : <a className="primary login-link" href="/api/auth/login">Googleでログイン</a>}
    <small>限定公開の体験版です。学習の進みぐあいはまだ保存されません。</small>
  </section></main>;
}
