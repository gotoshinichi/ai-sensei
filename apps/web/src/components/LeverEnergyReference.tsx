'use client';
import {useState} from 'react';
import course from '../../../../content/courses/science-grade6-lever/v1/course.json';
const data=course.energyReference;

export default function LeverEnergyReference(){
 const [ratio,setRatio]=useState(3),[progress,setProgress]=useState(100);
 const angle=Math.asin(progress/400), x=150+60*ratio*Math.cos(angle), y=150+60*ratio*Math.sin(angle);
 const lx=150-60*Math.cos(angle), ly=150-60*Math.sin(angle);
 const height=progress/1000, distance=height*ratio, work=6*height;
 return <section className="lever-energy-reference">
  <h3>{data.leverTitle}</h3><p>{data.leverText}</p>
  <figure className="combustion-visual lever-work"><figcaption>同じ荷物を、同じ高さまで上げる</figcaption>
   <div className="button-row">{[1,2,3].map(n=><button type="button" key={n} className={ratio===n?'primary':'secondary'} aria-pressed={ratio===n} onClick={()=>setRatio(n)}>力点までの距離：{n}倍</button>)}</div>
   <svg viewBox="0 0 440 290" role="img" aria-label={`荷物は${height.toFixed(2)}m上がり、手は${distance.toFixed(2)}m下がる。押す力は${6/ratio}N。`}>
    <path d="M150 150 l-22 50 h44Z" fill="#7299a6"/>
    <path d={`M90 150 H${150+60*ratio}`} stroke="#a3b0b6" strokeDasharray="5 4" strokeWidth="5"/>
    <path d={`M${lx} ${ly} L${x} ${y}`} stroke="#927654" strokeWidth="9"/>
    <rect x={lx-23} y={ly-47} width="46" height="42" rx="5" fill="#eac277"/>
    <text x={lx} y={ly-20} textAnchor="middle" fontSize="18">6N</text>
    <path d={`M${x} ${y-65} v45 l-7-10 m7 10 l7-10`} fill="none" stroke="#2e7e95" strokeWidth="4"/>
    <text x={x} y={y-77} textAnchor="middle" fontSize="18">押す力 {6/ratio}N</text>
    <path d={`M55 150 V${ly} M${x+28} 150 V${y}`} stroke="#b06f26" strokeWidth="4"/>
    <text x="75" y="57" textAnchor="middle" fontSize="17">荷物が上がる</text>
    <text x="75" y="80" textAnchor="middle" fontSize="17">{height.toFixed(2)}m ↑</text>
    <text x="300" y="245" textAnchor="middle" fontSize="17">手が下がる ↓ {distance.toFixed(2)}m</text>
    <text x="150" y="225" textAnchor="middle" fontSize="17">支点</text>
    <text x="220" y="278" textAnchor="middle" fontSize="16">点線：動かす前の棒</text>
   </svg>
   <label className="combustion-time">持ち上げる高さ：{height.toFixed(2)}m<input type="range" min="0" max="100" step="10" value={progress} aria-label="持ち上げる高さ" onChange={e=>setProgress(Number(e.target.value))}/></label>
   <div className="lever-calculation" role="status"><p>手がする仕事：{6/ratio}N × {distance.toFixed(2)}m ＝ {work.toFixed(2)}J</p><p>荷物にする仕事：6N × {height.toFixed(2)}m ＝ {work.toFixed(2)}J</p><strong>小さな力 × 長い移動距離 ＝ 大きな力 × 短い移動距離</strong></div>
   <p className="source-note">{data.leverNote}</p>
  </figure>
  <p>{data.leverRule}</p>
  <h3>{data.bikeTitle}</h3><p>{data.bikeText}</p><p>{data.bikeExample}</p>
  <figure className="combustion-visual bike-work"><figcaption>同じ道のり：どちらも後輪2回転</figcaption>
   <svg viewBox="0 0 440 450" role="img" aria-label="前32枚固定。後ろ16枚ではペダル1回転、後ろ32枚の低いギアではペダル2回転。同じ道のりに必要な仕事は同じ。">
    {[0,1].map(i=><g key={i} transform={`translate(0 ${i*215})`}>
     <text x="220" y="28" textAnchor="middle" fontSize="20">{i===0?'後ろ16枚：高いギア':'後ろ32枚：低いギア'}</text>
     {Array.from({length:i+1},(_,j)=><g key={j} transform={`translate(${i===0?100:65+j*75} 88)`}><circle r="25" fill="#edf5f8" stroke="#397b91" strokeWidth="3"/><path d="M0 0 h20" stroke="#397b91" strokeWidth="4"/><text x="0" y="8" textAnchor="middle" fontSize="22">↻</text></g>)}
     <text x="105" y="140" textAnchor="middle" fontSize="17">ペダル{i+1}回転</text>
     <path d="M195 88 h40 l-9-7 m9 7 l-9 7" stroke="#8a774f" strokeWidth="3" fill="none"/>
     <circle cx="305" cy="88" r="30" fill="none" stroke="#567181" strokeWidth="4"/><path d="M275 88 h60 M305 58 v60" stroke="#567181" strokeWidth="2"/>
     <text x="305" y="140" textAnchor="middle" fontSize="17">後輪2回転</text>
     <text x="220" y="173" textAnchor="middle" fontSize="18">踏む力 {i===0?'1':'½'} × 足の移動距離 {i+1}</text>
     <text x="220" y="199" textAnchor="middle" fontSize="18">仕事の比：{i===0?'1 × 1':'½ × 2'} ＝ 1</text>
    </g>)}
   </svg><p className="source-note">力・足の移動距離・仕事の数値は、高いギアを1とした比です。{data.bikeNote}</p>
  </figure>
  <h3>{data.realTitle}</h3><p>{data.realText}</p>
  <p className="reading-takeaway">ゆっくり動かす実物では、入れた仕事 ＝ 荷物などにする仕事 ＋ 熱や音などに変わるエネルギー。</p>
  <p className="source-note">参考資料：{data.sources.map((s,i)=><span key={s.url}>{i?' ／ ':''}<a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></span>)}</p>
 </section>;
}
