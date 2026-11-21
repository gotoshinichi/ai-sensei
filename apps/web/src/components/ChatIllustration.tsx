export type ChatDiagram = {
  kind: 'fraction' | 'bars' | 'steps'; caption: string; labels: string[]; values: number[];
};

// All geometry is computed here. Model output is never interpreted as SVG/HTML/code.
export default function ChatIllustration({diagram: d}: {diagram: ChatDiagram}) {
  if (!d || typeof d.caption !== 'string' || !Array.isArray(d.labels) || !Array.isArray(d.values)
    || d.values.some(v => !Number.isFinite(v)) || d.labels.some(s => typeof s !== 'string')) return null;
  if (d.kind === 'fraction') {
    const [n, total] = d.values;
    if (d.values.length !== 2 || !Number.isInteger(n) || !Number.isInteger(total) || n < 0 || n > total || total < 1 || total > 20) return null;
    return <figure className="chat-illustration"><figcaption>{d.caption}</figcaption>
      <svg viewBox="0 0 300 64" role="img" aria-label={`${total}等分したうち${n}つ。${n}/${total}`}>
        {Array.from({length: total}, (_, i) => <rect key={i} x={2 + i * 296 / total} y="6" width={296 / total} height="40" fill={i < n ? '#286b98' : '#fff'} stroke="#183e57" strokeWidth="1.5"/>)}
      </svg><p>{total}こに分けたうち、色のついた部分は{n}こ（{n}/{total}）</p>
    </figure>;
  }
  if (d.kind === 'bars') {
    if (!d.labels.length || d.labels.length > 6 || d.labels.length !== d.values.length || d.values.some(n => n < 0 || n > 10000)) return null;
    const max = Math.max(1, ...d.values);
    return <figure className="chat-illustration"><figcaption>{d.caption}</figcaption>
      <ul className="chat-bars">{d.labels.map((label, i) => <li key={i}>
        <span>{label}：{d.values[i]}</span><div className="chat-bar-track" aria-hidden="true"><div style={{width: `${d.values[i] / max * 100}%`}}/></div>
      </li>)}</ul><small>棒はすべて0から始まり、同じ目盛りで比べています。</small>
    </figure>;
  }
  if (d.kind === 'steps' && d.labels.length >= 2 && d.labels.length <= 6) return <figure className="chat-illustration">
    <figcaption>{d.caption}</figcaption><ol className="chat-steps">{d.labels.map((label, i) => <li key={i}><span>{i + 1}. {label}</span>{i < d.labels.length - 1 && <b aria-hidden="true">↓</b>}</li>)}</ol>
  </figure>;
  return null;
}
