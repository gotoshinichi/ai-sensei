'use client';
import ContentParagraph from '@/components/ContentText';

import {useEffect,useMemo,useState} from 'react';
import MathFraction from './MathFraction';
import {baselSum,sawWave} from '../lib/piExploration';

export default function PiWave(){
 const [phase,setPhase]=useState(0),[playing,setPlaying]=useState(false),[terms,setTerms]=useState(5),[reduced,setReduced]=useState(false);
 useEffect(()=>{const media=window.matchMedia('(prefers-reduced-motion: reduce)');const update=()=>{setReduced(media.matches);if(media.matches)setPlaying(false)};update();media.addEventListener('change',update);return()=>media.removeEventListener('change',update)},[]);
 useEffect(()=>{if(!playing)return;let frame=0,last:number|null=null;const tick=(now:number)=>{if(last!==null){const elapsed=Math.min(now-last,80);setPhase(p=>(p+elapsed/10000)%1)}last=now;frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame)},[playing]);
 const t=phase*2*Math.PI,px=100+60*Math.cos(t),py=105-60*Math.sin(t),gx=220+380*phase;
 const wave=useMemo(()=>Array.from({length:401},(_,i)=>`${220+380*i/400},${105-60*Math.sin(2*Math.PI*i/400)}`).join(' '),[]);
 const sumPath=useMemo(()=>Array.from({length:801},(_,i)=>`${55+540*i/800},${155-34*sawWave(2*Math.PI*i/800,terms)}`).join(' '),[terms]);
 const sum=baselSum(terms);
 return <section className="pi-wave"><h3>参考：円の動き、波、バーゼル問題</h3><p>ここからは発展のお話です。練習問題のために覚える必要はありません。まず、円を回る点の「高さ」だけを右の紙に写してみましょう。</p>
 <div className="button-row"><button type="button" className="primary" disabled={reduced} onClick={()=>setPlaying(p=>!p)}>{playing?'波の動きを一時停止':'円と波を動かす'}</button><button type="button" className="secondary" onClick={()=>{setPlaying(false);setPhase(0)}}>最初に戻す</button></div>
 <svg viewBox="0 0 640 230" role="img" aria-label={`円を回る点と、その高さが描く波。1周の${Math.round(phase*100)}%の位置。横軸は進んだ時間、縦軸は中心からの高さ。`}>
 <line x1="30" x2="610" y1="105" y2="105" stroke="#b0c2b7"/><circle cx="100" cy="105" r="60" fill="none" stroke="#597d6a" strokeWidth="2"/><line x1="100" x2={px} y1="105" y2={py} stroke="#597d6a"/><line x1={px} x2={gx} y1={py} y2={py} stroke="#b1823e" strokeDasharray="5 4"/><polyline points={wave} fill="none" stroke="#d8e1db" strokeWidth="2"/><polyline points={Array.from({length:Math.floor(phase*400)+1},(_,i)=>`${220+380*i/400},${105-60*Math.sin(2*Math.PI*i/400)}`).join(' ')} fill="none" stroke="#397a5c" strokeWidth="3"/><circle cx={px} cy={py} r="6" fill="#a36530"/><circle cx={gx} cy={py} r="6" fill="#a36530"/><text x="100" y="200" textAnchor="middle">円を回る点</text><text x="410" y="200" textAnchor="middle">右へ時間が進む →</text><text x="235" y="28">高さの波（サインの波）</text><text x="185" y="110">0</text></svg>
 <label>1周の進み具合：{Math.round(phase*100)}%<input aria-label="円を回る点の位置" type="range" min="0" max="1000" value={Math.round(phase*1000)} onChange={e=>{setPlaying(false);setPhase(Number(e.target.value)/1000)}}/></label>{reduced&&<p>動きを減らす設定に合わせています。スライダーで位置を確かめられます。</p>}
 <p>点が上に来ると波も高くなり、下に来ると低くなります。1周すると同じ動きを繰り返します。円の角度を長さで表す方法では、1周が2πとなります。</p>
 <h3>波を重ねると、分数の足し算が現れる</h3><p>この波をもとに、1周の間に1回・2回・3回…と振動する波を、振れ幅2・1・2/3…で重ねます。n番目の波の振れ幅は2/nです。下の緑の線が重ねた波、茶色の点線が目指す「のこぎり形」の波です。</p>
 <label>足し合わせる波の数<select value={terms} onChange={e=>setTerms(Number(e.target.value))}>{[1,2,5,10,20,50].map(n=><option value={n} key={n}>{n}個</option>)}</select></label>
 <svg viewBox="0 0 640 305" role="img" aria-label={`${terms}個の波の和。のこぎり形の波に近づくが、両端では振動が残る。`}><line x1="55" x2="595" y1="155" y2="155" stroke="#b0c2b7"/><path d={`M55 ${155-34*Math.PI} L595 ${155+34*Math.PI}`} stroke="#a36530" strokeWidth="2" strokeDasharray="6 4" fill="none"/><polyline points={sumPath} fill="none" stroke="#397a5c" strokeWidth="2"/><circle cx={55+540*phase} cy={155-34*sawWave(t,terms)} r="5" fill="#a36530"/><text x="18" y="52">π</text><text x="18" y="160">0</text><text x="8" y="266">−π</text><text x="55" y="294" textAnchor="middle">0</text><text x="325" y="294" textAnchor="middle">π</text><text x="595" y="294" textAnchor="middle">2π</text></svg>
 <p>数を増やすと途中の部分は直線に近づきます。両端のジャンプの近くには振動が残り、端そのものでは0になります。有限個の波で完全に一致するわけではありません。</p>
 <div className="formula-panel"><p>バーゼル問題は、この和をどこまでも足すと何になるか、という問題です。</p><div className="pi-equation"><span>1 ＋</span><MathFraction n="1" d="2²"/><span>＋</span><MathFraction n="1" d="3²"/><span>＋ … ＝</span><MathFraction n="π²" d="6"/></div><ContentParagraph>今は{terms}個まで：和は約{sum.toFixed(6)}。6倍して平方根を取ると約{Math.sqrt(6*sum).toFixed(6)}です。</ContentParagraph><p>足す項を増やすと、この値は下からπに近づきます。平方根とは、同じ数を2回かけると元の数になる、0以上の数です。</p></div>
 <details><summary>どうして「波」からこの和になるの？（さらに発展）</summary><p>高さを2乗し、1周分で平均した値を考えます。違う回数で振動する波どうしのかけ算は、1周分で平均すると0になります。この性質により、重ねた波の「高さの2乗の平均」は、各波のものを足して求められます。</p><p>n番目の波の振れ幅は2/nなので、その値は2/n²です。一方、茶色の波は高さがπから−πまで直線的に変わり、2乗の平均はπ²/3になります。無限に波を重ねた場合を数学的に調べると、次の等式が得られます（パーセバルの等式）。</p><div className="pi-equation"><MathFraction n="π²" d="3"/><span>＝ 2 ×（1 ＋</span><MathFraction n="1" d="2²"/><span>＋</span><MathFraction n="1" d="3²"/><span>＋ …）</span></div><p>両辺を2でわると、バーゼル問題の答えπ²/6になります。アニメーションは関係を見るための図です。厳密な証明には積分・フーリエ級数など、小学校より先で学ぶ数学を使います。</p></details>
 <ContentParagraph>この和を使う方法は、近づく速さがゆっくりです。100項なら約{Math.sqrt(6*baselSum(100)).toFixed(6)}、1000項なら約{Math.sqrt(6*baselSum(1000)).toFixed(6)}になります。ここでいう項とは、足し算に入れる一つ一つの分数です。</ContentParagraph>
 <ContentParagraph className="source-note">参考：<a href="https://math.mit.edu/classes/18.085/summer2014/pset/pset7_sol.pdf" target="_blank" rel="noreferrer">MIT：のこぎり波とパーセバルの等式</a>、<a href="https://math.iit.edu/~fass/Notes461_Ch3Print.pdf" target="_blank" rel="noreferrer">IIT：Fourier Series</a>。図とアニメーションは本教材で作成しています。</ContentParagraph>
 </section>;
}

