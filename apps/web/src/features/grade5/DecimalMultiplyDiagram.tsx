import {ContentLabel} from '@/components/ContentText';
import {formatNumber as f, multiplicationPlan, type Grade5Lab} from './mathContent';
export default function DecimalMultiplyDiagram({lab,n}:{lab:Grade5Lab;n:number}) {
 const count=Math.round(n*10),p=multiplicationPlan(lab.a,n);
 return <figure className="g5-diagram" data-multiply-factor={f(n)}>
  <svg viewBox="0 0 480 310" role="img" aria-label={`${lab.a}を1個分とした${f(n)}個分。0.1個分が${count}個で${p.answer}。`}>
   <text x="25" y="32" fontSize="19">もとの1個分＝{lab.a}</text>
   {Array.from({length:10},(_,i)=><rect key={i} x={40+i*20} y="50" width="20" height="40" fill="#e8f1e9" stroke="#315743"/>)}
   <text x="25" y="123" fontSize="19">0.1個分＝{f(lab.a/10)}</text>
   <text x="25" y="160" fontSize="19">求める{f(n)}個分＝{p.answer}</text>
   {Array.from({length:20},(_,i)=><rect key={i} data-tenth-filled={i<count?'true':'false'} x={40+i*20} y="178" width="20" height="40" fill={i<count?'#82b29a':'white'} stroke={i<10||i<count?'#315743':'#d5e0d8'}/>)}
   <line x1="240" x2="240" y1="43" y2="228" stroke="#315743" strokeWidth="2" strokeDasharray="5 5"/>
   <text x="40" y="246" textAnchor="middle">0</text><text x="240" y="246" textAnchor="middle">1個分</text><text x="440" y="246" textAnchor="middle">2個分</text>
   <text x="25" y="286" fontSize="18">色のついた部分：0.1個分が{count}個</text>
  </svg>
  <figcaption>上下で同じ長さが同じ量を表します。{f(n)}個分は、1個分<ContentLabel>{lab.a}</ContentLabel>より{n<1?'少ない':n>1?'多い':'増えも減りもしない'}量です。</figcaption>
  <ol className="g5-multiply-steps">
   <li>整数に直す：<ContentLabel>{lab.a}</ContentLabel> → <ContentLabel>{p.left}</ContentLabel>（<ContentLabel>{p.leftScale}</ContentLabel>倍）、{f(n)} → <ContentLabel>{p.right}</ContentLabel>（<ContentLabel>{p.rightScale}</ContentLabel>倍）。</li>
   <li>整数のかけ算：<ContentLabel>{p.left}</ContentLabel> × <ContentLabel>{p.right}</ContentLabel> ＝ <ContentLabel>{p.product}</ContentLabel>。</li>
   <li>{p.scale>1?`${p.scale}倍した分を戻す：${p.product} × 1/${p.scale} ＝ ${p.answer}。`:`そのまま答えは${p.answer}。`}</li>
  </ol>
 </figure>;
}
