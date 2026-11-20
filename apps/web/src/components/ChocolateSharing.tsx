'use client';
import ContentParagraph from '@/components/ContentText';

import {useEffect,useState} from 'react';
import MathFraction,{Equation,FractionResult} from './MathFraction';

export function ChocolateSharingPicture({parts=2,stage=0}:{parts?:number;stage?:number}){
 const h=160/parts;
 return <svg className="chocolate-sharing-picture" viewBox={`0 0 520 ${stage===0?270:430}`} role="img" aria-label={stage===0?'黒い外枠が板チョコ1枚。青い枠で囲った左の3つが、もとの4分の3枚。':`1枚を${4*parts}マスに区切り、青枠のもとの${3*parts}マスを${parts}等分。${stage===2?'3マスを下へ取り出した':'1つ分の3マスを確認する'}図。`}>
 <text x="260" y="26" textAnchor="middle">黒い外枠：板チョコ1枚</text>
 {[0,1,2,3].map(x=><rect key={x} x={80+x*90} y="65" width="90" height="160" fill={x<3?'#b77b4f':'#f6f1e9'} stroke="#fff" strokeWidth="2"/>)}
 <rect x="80" y="65" width="360" height="160" fill="none" stroke="#302a26" strokeWidth="3"/>
 <g style={{opacity:stage>0?1:0}} className="chocolate-sharing-cuts">{Array.from({length:parts-1},(_,i)=><line key={i} x1="80" x2="440" y1={65+h*(i+1)} y2={65+h*(i+1)} stroke="white" strokeWidth="3"/>)}</g>
 {stage===2&&[0,1,2].map(x=><rect key={x} x={80+x*90} y="65" width="90" height={h} fill="#f6f1e9" stroke="#875b16" strokeDasharray="5 4"/>)}
 {stage>0&&<g className="chocolate-sharing-piece" style={{transform:stage===2?'translateY(240px)':'translateY(0px)'}}>{[0,1,2].map(x=><rect key={x} x={80+x*90} y="65" width="90" height={h} fill="#69412d" stroke="white" strokeWidth="2"/>)}<rect x="80" y="65" width="270" height={h} fill="none" stroke="#875b16" strokeWidth="4"/></g>}
 <rect x="77" y="62" width="276" height="166" rx="3" fill="none" stroke="#17628b" strokeWidth="4"/>
 <text x="215" y="253" textAnchor="middle" fill="#17628b">青い枠：もとの3/4枚の範囲</text>
 {stage===2&&<text x="215" y="294" textAnchor="middle" fill="#69412d">取り出した1つ分：3マス</text>}
 </svg>;
}
export default function ChocolateSharing({interactive=false}:{interactive?:boolean}){
 const [parts,setParts]=useState(2),[stage,setStage]=useState(0),[run,setRun]=useState(0);
 useEffect(()=>{if(!interactive||run===0)return;const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(reduced){setStage(2);return}const cut=setTimeout(()=>setStage(1),350),take=setTimeout(()=>setStage(2),1800);return()=>{clearTimeout(cut);clearTimeout(take)}},[parts,run,interactive]);
 const start=(n:number)=>{setParts(n);setStage(0);setRun(v=>v+1)};
 return <section className="fraction-area"><h3>まず、もとの3/4枚を確かめよう</h3><p>黒い外枠は1枚全部です。4つのうち、青い枠で囲った3つを分けます。右の薄い1つは、分ける量に含めません。</p>
 {!interactive&&<ChocolateSharingPicture/>}
 {interactive&&<><div className="fraction-presets">{[2,3,4].map(n=><button type="button" className="secondary" key={n} aria-pressed={run>0&&parts===n} onClick={()=>start(n)}>{n}等分する</button>)}<button type="button" className="secondary" onClick={()=>{setRun(0);setStage(0)}}>最初の3/4枚に戻す</button></div><p>同じボタンを押すと、もう一度動きを見られます。</p></>}
 {!interactive&&<h3>2等分すると、1枚は8マス。1人分を3マス取り出す</h3>}
 <ChocolateSharingPicture parts={parts} stage={interactive?stage:2}/>
 <div aria-live="polite">{interactive&&stage===0?<p>青い枠の3つがもとの量です。何等分するか選ぼう。</p>:<><ContentParagraph>1枚を{4*parts}マスに区切ると、もとの量は青い枠の{3*parts}マスです。それを{parts}等分した1つ分は3マスです。{stage===1?'これから、その3マスを下へ取り出します。':'下の金色の枠で囲った3マスが、取り出した1つ分です。青い枠の点線部分は、取り出した場所です。'}</ContentParagraph><Equation><MathFraction n={3} d={4}/><span>÷ {parts} ＝</span><MathFraction n={3} d={4}/><span>×</span><MathFraction n={1} d={parts}/><span>＝</span><MathFraction n={3} d={4*parts}/><span>枚</span></Equation>{parts===3&&<ContentParagraph>約分すると <FractionResult n={3} d={4*parts}/> 枚です。</ContentParagraph>}</>}</div>
 </section>;
}
