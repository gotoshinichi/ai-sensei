'use client';
import ContentParagraph from '@/components/ContentText';

import {useEffect,useState} from 'react';
import {Sector} from './GeometryFigures';
const names=['三つの辺','二辺とその間の角','一辺とその両端の角'];
export function ConstructionPicture({method,step}:{method:number;step:number}) {
 const a:[number,number]=[65,245],b:[number,number]=[345,245];
 const c:[number,number]=method===0?[244.2,110.6]:method===1?[177,51]:[65+280/(Math.sqrt(3)+1),245-280*Math.sqrt(3)/(Math.sqrt(3)+1)];
 const pts=[a,b,c].map(p=>p.join(',')).join(' ');
 return <figure className="g5-diagram"><svg viewBox="0 0 460 320" role="img" aria-label={`${names[method]}での作図、手順${step}。最後に見本と重なる`}>
  <text x="20" y="27">{method===0?'AB＝5cm、AC＝4cm、BC＝3cm':method===1?'AB＝5cm、AC＝4cm、角A＝60°':'AB＝5cm、角A＝60°、角B＝45°'}</text>
  <polygon points={pts} fill="none" stroke="#adbdb3" strokeDasharray="5 5"/>
  {step>=1&&<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#315743" strokeWidth="3"/>}
  {step>=2&&(method===0?<path d="M 281.37 187.02 A 224 224 0 0 0 177 51.01" fill="none" stroke="#b67934" strokeWidth="2"/>:<><line x1={a[0]} y1={a[1]} x2={a[0]+120} y2={a[1]-120*Math.sqrt(3)} stroke="#b67934" strokeWidth="2"/><Sector center={a} from={b} to={c} r={35}/><text x="104" y="222">60°</text></>)}
  {step>=3&&(method===0?<path d="M 177 245 A 168 168 0 0 1 345 77" fill="none" stroke="#397aa0" strokeWidth="2"/>:method===1?<><circle cx={c[0]} cy={c[1]} r="5" fill="#315743"/><text x="80" y="130">4cm</text></>:<><line x1={b[0]} y1={b[1]} x2={b[0]-210} y2={b[1]-210} stroke="#397aa0" strokeWidth="2"/><Sector center={b} from={a} to={c} r={35} color="#80aaca"/><text x="280" y="226">45°</text></>)}
  {step>=3&&<polygon points={pts} fill="#82b29a" fillOpacity=".2" stroke="#315743" strokeWidth="2"/>}
  <g className="g5-construction-copy" style={{opacity:step>=3?0.55:0,transform:step>=4?'translate(0px, 0px)':'translate(35px, -25px)'}}><polygon points={pts} fill="#80aaca" stroke="#397aa0" strokeWidth="2"/></g>
  <text x="50" y="268">A</text><text x="349" y="268">B</text>{step>=3&&<text x={c[0]} y={c[1]-12}>C</text>}<text x="190" y="270">5cm</text>
  <text x="25" y="307">{step===4?'同じ条件で作った見本と、ぴったり重なります。':'灰色の点線は完成する三角形の見本です。'}</text>
 </svg></figure>;
}
export default function ConstructionLab(){
 const [method,setMethod]=useState(0),[step,setStep]=useState(0),[playing,setPlaying]=useState(false);
 useEffect(()=>{if(!playing)return;const timer=setInterval(()=>setStep(s=>Math.min(4,s+1)),1100);return()=>clearInterval(timer);},[playing]);
 useEffect(()=>{if(step===4)setPlaying(false);},[step]);
 const instructions=[['ABを5cmで引く','Aから4cmのコンパスの弧をかく','Bから3cmの弧をかき、交点Cを結ぶ','同じ三辺で作った見本に重ねる'],['ABを5cmで引く','Aで60度の半直線を引く','Aから4cmの点Cを取りBと結ぶ','同じ二辺とその間の角の見本に重ねる'],['ABを5cmで引く','Aで60度の半直線を引く','Bで45度の半直線を引き、交点Cを結ぶ','同じ一辺と両端の角の見本に重ねる']];
 return <section data-construction-method={method}><h2>条件を変えて確かめよう</h2><p>方法を選び、作図を一手ずつ進めましょう。定規・分度器・コンパスでも同じ順に試せます。</p>
  <div className="button-row">{names.map((name,i)=><button type="button" className="secondary" aria-pressed={method===i} key={name} onClick={()=>{setMethod(i);setStep(0);setPlaying(false);}}>{name}</button>)}</div>
  <ConstructionPicture method={method} step={step}/><ContentParagraph aria-live="polite" data-construction-step={step}>{step===0?'準備：与えられた条件を確かめる':`${step}. ${instructions[method][step-1]}`}</ContentParagraph>
  <div className="button-row"><button type="button" className="secondary" disabled={step>=4} onClick={()=>{setPlaying(false);setStep(v=>v+1);}}>次の作図手順</button><button type="button" className="secondary" onClick={()=>{setStep(0);setPlaying(true);}}>作図を自動再生</button><button type="button" className="secondary" onClick={()=>setPlaying(false)} disabled={!playing}>一時停止</button><button type="button" className="secondary" onClick={()=>{setStep(0);setPlaying(false);}}>作図を最初に戻す</button></div>
  <p>条件が同じならCの位置が決まり、形と大きさが同じになります。三辺で決める場合、辺の反対側の交点でも裏返すと同じ三角形です。</p>
 </section>;
}
