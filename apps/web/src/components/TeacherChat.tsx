'use client';
import ContentParagraph, {ContentLabel} from '@/components/ContentText';


import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Send, Sparkles, X, RotateCcw } from 'lucide-react';
import VoiceControls from './VoiceControls';
import ChatIllustration, {type ChatDiagram} from './ChatIllustration';

type Message = { role: 'user' | 'assistant'; text: string; responseId?: string; diagrams?: ChatDiagram[];
  references?: {url: string; title: string; publisher: string}[]; searchStatus?: string };
type Conversation = { id?: string; messages: Message[] };
type Health = { mode: 'openai' | 'mock'; chat_ready: boolean; audio_ready: boolean; evaluation_logging?: boolean };
type Props = {
  open: boolean; onOpen: () => void; onClose: () => void;
  unit: number; title: string; stage: 'overview' | 'reading' | 'reference' | 'practice' | 'assessment';
  values: number[]; leveled: boolean; gradeId?: string; subjectId?: string;
  topic?: `g5-${string}` | 'statistics' | 'fractions' | 'curriculum' | 'mixed' | 'expressions' | 'proportion' | 'ratio' | 'equations' | 'scaling' | 'symmetry' | 'circle' | 'volume' | 'estimation' | 'inquiry' | 'probability' | 'wordproblems' | 'combustion' | 'solutions' | 'lever' | 'electricity' | 'plants' | 'body' | 'ecosystem' | 'nature' | 'earth' | 'moon';
};

export default function TeacherChat(props: Props) {
  return <Chat key={`${props.gradeId || 'grade6'}:${props.subjectId || 'math'}:${props.topic || 'statistics'}`} {...props}/>;
}

function Chat({open, onOpen, onClose, unit, title, stage, values, leveled, topic = 'statistics', gradeId = 'grade6', subjectId = 'math'}: Props) {
  const [conversations, setConversations] = useState<Record<number, Conversation>>({});
  const conversationsRef = useRef(conversations); conversationsRef.current = conversations;
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [voiceBusy, setVoiceBusy] = useState(false);
  const [epoch, setEpoch] = useState(0);
  const [error, setError] = useState('');
  const [health, setHealth] = useState<Health | null>(null);
  const generation = useRef(0);
  const pending = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const current = conversations[unit] || {messages: []};
  const scope = {grade_id:gradeId, subject_id:subjectId, topic, unit};

  function invalidate() { generation.current++; controller.current?.abort(); pending.current = false; }
  useLayoutEffect(() => {
    invalidate(); setInput(''); setError(''); setBusy(false); setVoiceBusy(false);
    return invalidate;
  }, [unit, open]);
  useEffect(() => {
    const clear = () => { invalidate(); setConversations({}); setInput(''); setBusy(false); setVoiceBusy(false); setEpoch(e => e + 1); setHealth(null); };
    window.addEventListener('sensei-auth-ended', clear);
    return () => window.removeEventListener('sensei-auth-ended', clear);
  }, []);
  async function checkConnection() {
    const n = generation.current;
    try {
      const response = await fetch('/api/health', {cache:'no-store'});
      if (response.status === 401) window.dispatchEvent(new Event('sensei-auth-ended'));
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (n === generation.current) { setHealth(data); setError(data.chat_ready ? '' : 'AI先生の設定がまだ完了していません。'); }
    } catch { if (n === generation.current) { setHealth(null); setError('先生に接続できません。'); } }
  }
  useEffect(() => { void checkConnection(); }, [open]);
  useEffect(() => { end.current?.scrollIntoView({behavior:'smooth', block:'nearest'}); }, [current.messages, busy]);

  async function post(path: string, body: object, signal?: AbortSignal) {
    const response = await fetch('/api/' + path, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body), signal});
    if (response.status === 401) window.dispatchEvent(new Event('sensei-auth-ended'));
    const data = await response.json();
    if (!response.ok) throw new Error(typeof data.detail === 'string' ? data.detail : '質問の内容を確認してください。');
    return data;
  }
  async function ensureConversation() {
    const previous = conversationsRef.current[unit];
    if (previous?.id) return previous.id;
    const n = generation.current;
    const abort = new AbortController(); controller.current = abort;
    const deadline = setTimeout(() => abort.abort(), 15000);
    try {
      const data = await post('chat/open', scope, abort.signal);
      if (n !== generation.current) throw new Error('会話が切り替わりました。');
      const next = {...conversationsRef.current, [unit]:{id:data.conversation_id, messages:previous?.messages || []}};
      conversationsRef.current = next; setConversations(next);
      return data.conversation_id as string;
    } finally { clearTimeout(deadline); }
  }
  async function ask(question = input) {
    if (!question.trim() || question.trim().length > 500 || pending.current || voiceBusy || !health?.chat_ready) return;
    pending.current = true; setBusy(true); setError('');
    const n = generation.current;
    try {
      const id = await ensureConversation();
      if (n !== generation.current) return;
      const abort = new AbortController(); controller.current = abort;
      const deadline = setTimeout(() => abort.abort(), 70000);
      try {
        const reply = await post('chat', {...scope, stage, message:question.trim(), conversation_id:id, request_id:crypto.randomUUID(),
          ...(topic === 'statistics' && stage === 'practice' && unit !== 6 && unit !== 7 ? {values, leveled} : {})}, abort.signal);
        if (n !== generation.current) return;
        setConversations(c => ({...c, [unit]:{id:reply.conversation_id, messages:[...(c[unit]?.messages || []).slice(-10), {role:'user',text:question.trim()}, {role:'assistant',text:reply.answer,responseId:reply.response_id,diagrams:reply.diagrams,references:reply.references,searchStatus:reply.search_status}]}}));
        setInput('');
      } finally { clearTimeout(deadline); }
    } catch (e) {
      if (n === generation.current) { setInput(question); setError((e as Error).name === 'AbortError' ? '回答に時間がかかっています。少し待ってから試してください。' : (e as Error).message); }
    } finally { if (n === generation.current) { pending.current = false; setBusy(false); } }
  }
  async function newConversation() {
    invalidate(); setEpoch(e => e + 1); setBusy(true); setVoiceBusy(false);
    const n = generation.current;
    try {
      if (current.id) await post('chat/reset', {conversation_id:current.id, context:scope});
      if (n !== generation.current) return;
      setConversations(c => ({...c, [unit]:{messages:[]}})); setInput(''); setError('');
    } catch { if (n === generation.current) setError('会話をリセットできませんでした。もう一度試してください。'); }
    finally { if (n === generation.current) setBusy(false); }
  }
  const suggestions = stage === 'assessment' ? ['ヒントをください', '考え方を教えて'] : ['この学習の進め方を教えて', 'わからないところを相談したい'];
  const label = unit === 0 ? 'Introduction' : `Unit ${unit} · ${title}`;
  if (!open) return <button className="chat-fab" onClick={onOpen}><Sparkles size={19}/> 先生に聞く <span>{health?.mode === 'mock' ? 'DEMO' : 'AI'}</span></button>;
  return <section className="chat-panel" aria-label="先生とのチャット">
    <div className="chat-header"><span className="teacher-symbol"><Sparkles size={20}/></span><div><b>いっしょに考えるAI先生</b><small>{health?.mode === 'mock' ? 'デモ応答' : 'OpenAI'} · {label}</small></div><button className="icon-button" aria-label="チャットを閉じる" onClick={onClose}><X size={20}/></button></div>
    <div className="chat-context">✧ この単元の教材と、ここでの会話をもとに答えます。必要に応じて図や公式の参考ページを添えます。</div>
    <div className="chat-messages" aria-live="polite">
      <div className="message assistant">こんにちは！ どんなことが気になった？<small>AIもまちがえることがあります。教材と比べながら考えよう。</small></div>
      {current.messages.map((m,i) => <div className={'message '+m.role} key={m.responseId || i}>{m.role==='assistant'?<>
        <ContentParagraph links={false}>{m.text}</ContentParagraph>
        {m.diagrams?.slice(0,2).map((d,j) => <ChatIllustration key={j} diagram={d}/>)}
        {!!m.references?.length && <aside className="chat-references" aria-label="公式の参考情報"><b>もっと知りたいときに</b><ul>
          {m.references.slice(0,3).map(ref => <li key={ref.url}><a href={ref.url} target="_blank" rel="noopener noreferrer">{ref.title}</a><small>{ref.publisher}</small></li>)}
        </ul></aside>}
        {m.searchStatus === 'no_sources' && <small>この学習に合う公式の参考ページを確認できませんでした。</small>}
        {m.searchStatus === 'unavailable' && <small>参考ページの検索ができませんでした。教材をもとにした説明を表示しています。</small>}
      </>:m.text}</div>)}
      {busy && <div className="message assistant">処理しています…</div>}
      {error && <ContentParagraph className="error" role="alert">{error}<button type="button" onClick={() => void checkConnection()}>接続を確認</button></ContentParagraph>}
      <div ref={end}/>
    </div>
    <div className="suggestions">{suggestions.map(q => <button disabled={busy || voiceBusy || !health?.chat_ready} key={q} onClick={() => void ask(q)}>{q}</button>)}</div>
    <form className="chat-form" onSubmit={e => {e.preventDefault(); void ask();}}>
      <textarea aria-label="先生への質問（音声の認識結果も確認できます）" rows={2} value={input} disabled={busy || voiceBusy} onChange={e => setInput(e.target.value)} placeholder="文字で入力するか、マイクで質問してね"/>
      <button aria-label="質問を送る" disabled={busy || voiceBusy || !input.trim() || input.trim().length > 500 || !health?.chat_ready}><Send size={18}/></button>
    </form>
    <small className="voice-count">{input.length}/500文字{input.length > 500 ? '：短くしてから送信してください。' : '：内容を確認して送信してください。'}</small>
    <VoiceControls key={`${unit}:${epoch}`} scope={scope} ready={!!health?.audio_ready} disabled={busy} responseId={current.messages.at(-1)?.responseId} ensureConversation={ensureConversation} onText={text => setInput(previous => previous ? previous+'\n'+text : text)} onBusy={setVoiceBusy}/>
    <div className="chat-bottom"><button className="text-button" onClick={() => void newConversation()}><RotateCcw size={11}/> 会話を新しくする</button><span>直近6往復を参考にします</span></div>
    <p className="chat-disclaimer">名前や学校名は話したり入力したりしないでね。履修・成績の記録は作りません。
      {health?.evaluation_logging ? '説明をよくするため、質問と回答を暗号化して保存します。' : '会話は一時的にだけ保持します。'}</p>
    {health?.evaluation_logging && <details className="chat-log-notice"><summary>会話の保存について</summary>
      <p>学年・科目・単元・学習段階と質問・回答・図・参考情報を、運営者が説明の質を確かめるために保存します。アカウント情報や録音は保存しませんが、文章に書いた個人情報が残ることがあります。</p>
      <p>評価用ログは「会話を新しくする」やログアウトでも消えません。保存期間と削除は運営者が管理し、閲覧できる担当者を限定します。</p>
    </details>}
  </section>;
}
