'use client';

import { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, X, RotateCcw } from 'lucide-react';

type Message = { role: 'user' | 'assistant'; text: string };
type Conversation = { id?: string; messages: Message[] };
type Health = { mode: 'openai' | 'mock'; chat_ready: boolean; model: string | null };
type Reply = { answer: string; conversation_id: string; mode: string };
type Props = {
  open: boolean; onOpen: () => void; onClose: () => void;
  unit: number; title: string; stage: 'overview' | 'reading' | 'practice' | 'assessment';
  values: number[]; leveled: boolean; topic?: 'statistics' | 'fractions' | 'curriculum' | 'mixed' | 'expressions' | 'proportion' | 'ratio' | 'equations' | 'scaling' | 'symmetry' | 'circle' | 'volume' | 'estimation' | 'inquiry' | 'probability';
};

export default function TeacherChat({ open, onOpen, onClose, unit, title, stage, values, leveled, topic = 'statistics' }: Props) {
  const [conversations, setConversations] = useState<Record<number, Conversation>>({});
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [health, setHealth] = useState<Health | null>(null);
  const [connectionError, setConnectionError] = useState('');
  const [pendingUnit, setPendingUnit] = useState<number | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const controller = useRef<AbortController | null>(null);
  const current = conversations[unit] || { messages: [] };

  async function checkConnection() {
    try {
      const r = await fetch('/api/health', { cache: 'no-store' });
      if (!r.ok) throw new Error();
      const data: Health = await r.json();
      setHealth(data);
      setConnectionError(data.chat_ready ? '' : 'AI先生の設定がまだ完了していません。');
    } catch { setConnectionError('先生に接続できません。サーバーの起動を確認してください。'); setHealth(null); }
  }
  useEffect(() => { void checkConnection(); return () => controller.current?.abort(); }, []);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [conversations, busy, open]);

  async function ask(question = input) {
    if (!question.trim() || busy || !health?.chat_ready) return;
    const id = unit;
    const previous = conversations[id] || { messages: [] };
    const abort = new AbortController();
    controller.current = abort;
    const timeout = setTimeout(() => abort.abort(), 70000);
    setInput(''); setBusy(true); setPendingUnit(id); setErrors(e => ({ ...e, [id]: '' }));
    setConversations(c => ({ ...c, [id]: { ...previous, messages: [...previous.messages, { role: 'user', text: question }] } }));
    try {
      const response = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: abort.signal,
        body: JSON.stringify({ message: question.trim(), unit: id, stage, topic,
          ...(topic === 'statistics' && stage === 'practice' && id !== 6 && id !== 7 ? { values, leveled } : {}),
          ...(previous.id ? { conversation_id: previous.id } : {}) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(typeof data.detail === 'string' ? data.detail : '質問の内容を確認して、もう一度送ってください。');
      const reply = data as Reply;
      setConversations(c => ({ ...c, [id]: { id: reply.conversation_id,
        messages: [...previous.messages, { role: 'user', text: question }, { role: 'assistant', text: reply.answer }] } }));
    } catch (error) {
      setConversations(c => ({ ...c, [id]: previous }));
      setInput(question);
      setErrors(e => ({ ...e, [id]: abort.signal.aborted ? '回答に時間がかかっています。少し待ってからもう一度送ってください。' : (error as Error).message }));
    } finally { clearTimeout(timeout); setBusy(false); setPendingUnit(null); }
  }

  async function newConversation() {
    if (busy) return;
    const id = unit;
    const conversationId = conversations[id]?.id;
    if (conversationId) {
      try {
        const response = await fetch('/api/chat/reset', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ conversation_id: conversationId }) });
        if (!response.ok) throw new Error();
      } catch { setErrors(e => ({ ...e, [id]: '会話をリセットできませんでした。もう一度試してください。' })); return; }
    }
    setConversations(c => ({ ...c, [id]: { messages: [] } }));
    setErrors(e => ({ ...e, [id]: '' })); setInput('');
  }

  const suggestions = topic !== 'statistics' ? ['この学習の進め方を教えて', 'わからないところを相談したい'] : stage === 'overview' ? ['この科目で何ができるようになる？', 'Unit 1から8の流れを教えて']
    : unit === 6 || unit === 7 ? ['10歳はどの区間に入る？', unit === 7 ? '人口のグラフから何がわかる？' : '度数の数え方を教えて']
    : stage === 'practice' ? ['今の数を使って説明して', '平均と中央値はどう違う？']
    : ['ヒントをください', '前後のUnitとどうつながる？'];
  const context = stage === 'overview' ? '科目全体' : unit === 0 ? 'Introduction' : `Unit ${unit} · ${title}`;

  if (!open) return <button className="chat-fab" onClick={onOpen}><Sparkles size={19}/> 先生に聞く <span>{health?.mode === 'mock' ? 'DEMO' : 'AI'}</span></button>;
  return <section className="chat-panel" aria-label="先生とのチャット">
    <div className="chat-header"><span className="teacher-symbol"><Sparkles size={20}/></span>
      <div><b>いっしょに考えるAI先生</b><small>{health?.mode === 'mock' ? 'デモ応答' : 'OpenAI'} · {context}</small></div>
      <button className="icon-button" aria-label="チャットを閉じる" onClick={onClose}><X size={20}/></button>
    </div>
    <div className="chat-context"><BookContext/> 単元の目標と各ユニットの流れを踏まえて答えます。</div>
    <div className="chat-messages" aria-live="polite">
      <div className="message assistant">こんにちは！ 数のひみつをいっしょに探そう。{stage === 'overview' ? 'この科目で学ぶことも、案内できるよ。' : '今のユニットについて、どんなことが気になった？'}<small>{health?.mode === 'mock' ? '現在は接続テスト用のデモモードです。' : 'AIもまちがえることがあります。教材と比べながら考えよう。'}</small></div>
      {current.messages.map((m, i) => <div className={'message ' + m.role} key={i}>{m.text}</div>)}
      {busy && pendingUnit === unit && <div className="message assistant">教材と質問を見ながら考えています…</div>}
      {errors[unit] && <p className="error" role="alert">{errors[unit]}</p>}
      {connectionError && <div className="error" role="alert">{connectionError}<button className="text-button" onClick={checkConnection}>接続を確認</button></div>}
      <div ref={end}/>
    </div>
    <div className="suggestions">{suggestions.map(q => <button disabled={busy || !health?.chat_ready} key={q} onClick={() => ask(q)}>{q}</button>)}</div>
    <form className="chat-form" onSubmit={e => { e.preventDefault(); void ask(); }}>
      <input aria-label="先生への質問" maxLength={500} value={input} onChange={e => setInput(e.target.value)} placeholder="気になることを聞いてみよう"/>
      <button aria-label="質問を送る" disabled={busy || !input.trim() || !health?.chat_ready}><Send size={18}/></button>
    </form>
    <div className="chat-bottom"><button className="text-button" onClick={newConversation} disabled={busy}><RotateCcw size={11}/> 会話を新しくする</button><span>直近6往復を参考にします</span></div>
    <p className="chat-disclaimer">名前や学校名は入力しないでね。現在は開発者向けの試用です。</p>
  </section>;
}

function BookContext() { return <span aria-hidden="true">✧</span>; }
