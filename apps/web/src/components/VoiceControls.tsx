'use client';
import ContentParagraph from '@/components/ContentText';


import { useEffect, useRef, useState } from 'react';
import { encodeWave } from '@/lib/voice';

type Scope = { grade_id: string; subject_id: string; topic: string; unit: number };
type Props = { scope: Scope; ready: boolean; disabled: boolean; responseId?: string;
  ensureConversation: () => Promise<string>; onText: (text: string) => void; onBusy: (busy: boolean) => void };

export default function VoiceControls({ scope, ready, disabled, responseId, ensureConversation, onText, onBusy }: Props) {
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [supported, setSupported] = useState(false);
  const generation = useRef(0);
  const mounted = useRef(true);
  const active = useRef(false);
  const finishing = useRef(false);
  const abort = useRef<AbortController | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const context = useRef<AudioContext | null>(null);
  const node = useRef<AudioWorkletNode | null>(null);
  const source = useRef<MediaStreamAudioSourceNode | null>(null);
  const chunks = useRef<Float32Array[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const player = useRef<HTMLAudioElement | null>(null);
  const url = useRef<string | null>(null);
  const conversation = useRef('');
  const valid = (n: number) => mounted.current && generation.current === n;

  function releaseRecording() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    stream.current?.getTracks().forEach(t => t.stop()); stream.current = null;
    source.current?.disconnect(); source.current = null;
    node.current?.disconnect(); node.current = null;
    if (context.current) void context.current.close().catch(() => {});
    context.current = null;
  }
  function cancel() {
    generation.current++;
    abort.current?.abort(); abort.current = null;
    releaseRecording(); chunks.current = [];
    if (player.current) { player.current.pause(); player.current.removeAttribute('src'); player.current.load(); player.current = null; }
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = null;
    active.current = false; finishing.current = false;
    if (mounted.current) { setStatus(''); onBusy(false); }
  }
  useEffect(() => {
    mounted.current = true;
    setSupported(window.isSecureContext && typeof navigator.mediaDevices?.getUserMedia === 'function' && typeof window.AudioContext === 'function' && typeof window.AudioWorkletNode === 'function');
    const stop = () => cancel();
    const hide = () => { if (document.hidden) cancel(); };
    window.addEventListener('sensei-auth-ended', stop);
    document.addEventListener('visibilitychange', hide);
    return () => { mounted.current = false; cancel(); window.removeEventListener('sensei-auth-ended', stop); document.removeEventListener('visibilitychange', hide); };
    // The parent keys this component by scope and conversation generation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function checked(response: Response) {
    if (response.status === 401) window.dispatchEvent(new Event('sensei-auth-ended'));
    if (!response.ok) { const data = await response.json(); throw new Error(typeof data.detail === 'string' ? data.detail : '音声を処理できませんでした。'); }
    return response;
  }

  async function start() {
    if (!supported || disabled || active.current || !ready) return;
    cancel(); const n = generation.current;
    active.current = true; onBusy(true); setStatus('準備中'); setError('');
    try {
      const audio = new AudioContext(); context.current = audio;
      await audio.resume();
      const media = await navigator.mediaDevices.getUserMedia({audio: {channelCount: 1, echoCancellation: true, noiseSuppression: true}});
      if (!valid(n)) { media.getTracks().forEach(t => t.stop()); return; }
      stream.current = media;
      conversation.current = await ensureConversation();
      if (!valid(n)) return;
      await audio.audioWorklet.addModule('/voice-recorder.js');
      if (!valid(n)) return;
      const recorder = new AudioWorkletNode(audio, 'voice-recorder'); node.current = recorder;
      const input = audio.createMediaStreamSource(media); source.current = input;
      chunks.current = [];
      recorder.port.onmessage = e => {
        if (valid(n) && e.data instanceof Float32Array) chunks.current.push(e.data);
      };
      input.connect(recorder); recorder.connect(audio.destination);
      setStatus('録音中');
      timer.current = setTimeout(() => void finish(n), 60000);
    } catch (e) {
      if (valid(n)) { cancel(); setError('マイクを使用できません。許可と接続を確認するか、文字で入力してください。' + ((e as Error).name === 'NotAllowedError' ? '（マイクの許可が必要です）' : '')); }
    }
  }

  async function finish(n = generation.current) {
    const recorder = node.current, audio = context.current;
    if (!recorder || !audio || !valid(n) || finishing.current) return;
    finishing.current = true;
    if (timer.current) clearTimeout(timer.current);
    setStatus('文字にしています');
    try {
      // Stop microphone input before flushing the worklet's final samples.
      source.current?.disconnect();
      await new Promise<void>(resolve => {
        const fallback = setTimeout(resolve, 300);
        recorder.port.onmessage = e => {
          if (!valid(n)) { clearTimeout(fallback); resolve(); return; }
          if (e.data === 'flushed') { clearTimeout(fallback); resolve(); }
          else if (e.data instanceof Float32Array) chunks.current.push(e.data);
        };
        recorder.port.postMessage('flush');
      });
      if (!valid(n)) return;
      const wav = encodeWave(chunks.current, audio.sampleRate);
      releaseRecording(); chunks.current = [];
      const controller = new AbortController(); abort.current = controller;
      const deadline = setTimeout(() => controller.abort(), 65000);
      try {
        const query = new URLSearchParams({...scope, unit: String(scope.unit), conversation_id: conversation.current, request_id: crypto.randomUUID()});
        const response = await checked(await fetch('/api/audio/transcribe?' + query, {method:'POST', headers:{'Content-Type':'audio/wav'}, body:wav, signal:controller.signal}));
        const data = await response.json();
        if (valid(n)) { onText(data.text); setStatus(''); active.current = false; onBusy(false); }
      } finally { clearTimeout(deadline); }
    } catch (e) {
      if (valid(n)) { cancel(); setError((e as Error).name === 'AbortError' ? '時間がかかっています。録音し直すか文字で入力してください。' : (e as Error).message); }
    }
  }

  async function speak() {
    if (!ready || disabled || active.current || !responseId) return;
    cancel(); const n = generation.current;
    active.current = true; onBusy(true); setStatus('音声を準備中'); setError('');
    const controller = new AbortController(); abort.current = controller;
    const deadline = setTimeout(() => controller.abort(), 65000);
    try {
      const id = await ensureConversation();
      if (!valid(n)) return;
      const response = await checked(await fetch('/api/audio/speech', {method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...scope, conversation_id:id, response_id:responseId, request_id:crypto.randomUUID()}), signal:controller.signal}));
      const blob = await response.blob();
      if (!valid(n)) return;
      url.current = URL.createObjectURL(blob);
      const sound = new Audio(url.current); player.current = sound;
      sound.onended = () => { if (valid(n)) cancel(); };
      sound.onerror = () => { if (valid(n)) { cancel(); setError('音声を再生できませんでした。文字の回答を確認してください。'); } };
      await sound.play();
      if (valid(n)) setStatus('読み上げ中');
    } catch (e) {
      if (valid(n)) { cancel(); setError((e as Error).name === 'AbortError' ? '音声の準備がタイムアウトしました。文字の回答はそのまま読めます。' : (e as Error).message); }
    } finally { clearTimeout(deadline); }
  }

  return <div className="voice-controls">
    <div className="voice-buttons">
      {status === '録音中' ? <button type="button" onClick={() => void finish()}>録音を終えて文字にする</button>
        : <button type="button" disabled={!supported || !ready || disabled || !!status} onClick={() => void start()}>マイクで質問</button>}
      <button type="button" disabled={!ready || disabled || !!status || !responseId} onClick={() => void speak()}>最新の回答を読み上げる</button>
      {status && <button type="button" onClick={cancel}>{status === '読み上げ中' ? '読み上げを止める' : '取り消す'}</button>}
    </div>
    <ContentParagraph role="status">{status || '録音は最大60秒。文字になった質問を確認してから送信できます。'}</ContentParagraph>
    {!supported && <p>この環境では録音を利用できません。文字で質問できます。</p>}
    {!ready && <p>音声はAI接続時に利用できます。</p>}
    {error && <ContentParagraph className="error" role="alert">{error}</ContentParagraph>}
    <small>録音は文字にするためOpenAIへ送ります。読み上げはAIの合成音声です。</small>
  </div>;
}
