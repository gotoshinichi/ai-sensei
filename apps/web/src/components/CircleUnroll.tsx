'use client';
import ContentParagraph from '@/components/ContentText';
import {useEffect,useState} from 'react';
import CalculationSteps from './CalculationSteps';
import {RING_RADIUS,RING_CENTER,TRIANGLE_TOP,ringProgress,ringPath} from '../lib/circleUnroll';

export function CircleUnrollPicture({progress,count}:{progress:number;count:number}){
 const complete=progress>=1,dr=RING_RADIUS/count;
 return <svg viewBox="0 0 720 420" role="img" aria-label={`円を${count}本の細い輪に分け、外側からほどく図。進み具合${Math.round(progress*100)}%。${complete?'底辺が円周、高さが半径の三角形に近い形。':'上の輪がほどけて、下に長さの違う帯が並びます。'}`}>
 <path d={`M360 ${TRIANGLE_TOP} L${360-Math.PI*RING_RADIUS} ${TRIANGLE_TOP+RING_RADIUS} H${360+Math.PI*RING_RADIUS} Z`} fill="none" stroke="#9bada2" strokeDasharray="5 5"/>
 {Array.from({length:count},(_,i)=>{
  const radius=RING_RADIUS-(i+0.5)*dr,p=ringProgress(progress,i,count);
  return <path key={i} d={ringPath(radius,p)} fill="none" stroke={i%2===0?'#477d68':'#c59042'} strokeWidth={dr} strokeLinecap="butt"/>;
 })}
 {progress===0&&<><circle cx={RING_CENTER[0]} cy={RING_CENTER[1]} r="2.5" fill="#233f31"/><line x1="360" y1="120" x2={360+RING_RADIUS} y2="120" stroke="#203e6b" strokeWidth="2"/><text x="380" y="111" fontSize="17">半径</text></>}
 <text x="360" y="22" textAnchor="middle" fontSize="17">{complete?'細い輪が、長さの違う帯になりました':'外側の輪ほど長く、中心に近い輪ほど短い'}</text>
 <g stroke="#315743" fill="none"><path d={`M${360-Math.PI*RING_RADIUS} 351 V365 M${360-Math.PI*RING_RADIUS} 358 H${360+Math.PI*RING_RADIUS} M${360+Math.PI*RING_RADIUS} 351 V365`}/><path d={`M52 ${TRIANGLE_TOP} H68 M60 ${TRIANGLE_TOP} V${TRIANGLE_TOP+RING_RADIUS} M52 ${TRIANGLE_TOP+RING_RADIUS} H68`}/></g>
 <text x="360" y="389" textAnchor="middle" fontSize="17">底辺：円周 ＝ 半径 × 2 × 3.14</text>
 <text x="22" y="294" textAnchor="middle" fontSize="15"><tspan x="22">高</tspan><tspan x="22" dy="18">さ</tspan></text>
 <text x="75" y="240" fontSize="16">高さ：半径</text>
 </svg>;
}

export default function CircleUnroll(){
 const [progress,setProgress]=useState(0),[playing,setPlaying]=useState(false),[count,setCount]=useState(32),[reduced,setReduced]=useState(false);
 useEffect(()=>{
  const query=window.matchMedia('(prefers-reduced-motion: reduce)');
  const update=()=>{setReduced(query.matches);if(query.matches)setPlaying(false)};
  update();query.addEventListener('change',update);return()=>query.removeEventListener('change',update);
 },[]);
 useEffect(()=>{
  if(!playing)return;
  let frame=0,last:number|null=null;
  const tick=(now:number)=>{
   if(last!==null){const delta=Math.min(now-last,100)/14000;setProgress(p=>Math.min(1,p+delta))}
   last=now;frame=requestAnimationFrame(tick);
  };
  frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);
 },[playing]);
 useEffect(()=>{if(progress>=1)setPlaying(false)},[progress]);
 const jump=(value:number)=>{setPlaying(false);setProgress(value)};
 return <section className="circle-unroll"><h3>もう一つの見方：輪をほどくと、三角形に！</h3><p>円を、木の年輪のような細い輪の集まりと考えます。外側から輪を1か所で切り、まっすぐにほどいて並べてみましょう。</p>
 <div className="button-row"><button type="button" className="primary" onClick={()=>{if(reduced){jump(1);return}if(progress>=1)setProgress(0);setPlaying(!playing)}}>{reduced?'完成形を表示':playing?'一時停止':progress>=1?'もう一度再生':progress>0?'続きから再生':'アニメーションを再生'}</button><button type="button" className="secondary" onClick={()=>jump(0)}>最初に戻す</button><button type="button" className="secondary" onClick={()=>jump(1)}>完成形を見る</button></div>
 <label>輪の細かさ<select value={count} onChange={e=>{setCount(Number(e.target.value));jump(0)}}>{[16,32,64].map(n=><option key={n} value={n}>{n}本の輪</option>)}</select></label>
 <CircleUnrollPicture progress={progress} count={count}/>
 <label>アニメーションの進み具合：{Math.round(progress*100)}%<input type="range" min="0" max="1000" step="1" value={Math.round(progress*1000)} onChange={e=>jump(Number(e.target.value)/1000)} aria-valuetext={`${Math.round(progress*100)}パーセント`}/></label>
 <ContentParagraph>スライダーを動かすと、途中で止めたり、前に戻したりできます。{reduced&&'端末の「動きを減らす」設定に合わせ、自動再生は行いません。'}</ContentParagraph>
 <div className="reading-takeaway"><p>一番外側の帯の長さは、円周に近づきます。輪の幅を全部積み重ねた高さは、円の半径です。</p><p>図の点線は目指す三角形です。有限の太さの輪では端が階段状になります。十分に細くした輪を帯として考えると、底辺が円周、高さが半径の三角形に近づきます。</p></div>
 <div className="formula-panel"><p>三角形の面積「底辺×高さ÷2」を使います。</p><CalculationSteps text={'円の面積 ＝ (半径 × 2 × 3.14) × 半径 ÷ 2\n＝ 半径 × 半径 × 3.14'}/><p>2をかけて2でわる部分が打ち消し合います。長方形に並べたときと同じ公式になりました。</p></div>
 <p className="source-note">輪をほどく動きは、十分に細い輪を帯とみなす説明用のアニメーションです。太い輪をそのまま変形できるという意味ではありません。</p>
 </section>;
}
