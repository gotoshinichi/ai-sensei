'use client';
import ContentParagraph, {ContentLabel} from '@/components/ContentText';

import {useId, useState} from 'react';
import CalculationSteps from '@/components/CalculationSteps';
import {FractionText} from '@/components/FractionVisuals';
import {formatNumber as f, gcd, labResult, type Grade5Lab} from './mathContent';
import DecimalMultiplyDiagram from './DecimalMultiplyDiagram';
import {DivisionMeaning,DivisionMethod,RemainderFigure} from './DivisionFigures';
import {FractionReasoning} from './FractionReasoning';
import {TriangleAngles,PolygonAngles,CircleBounds} from './GeometryFigures';
import ConstructionLab,{ConstructionPicture} from './ConstructionLab';
import DivisorDiagram from './DivisorDiagram';
import DecimalShiftDiagram from './DecimalShiftDiagram';

const ink='#315743', green='#82b29a', pale='#e8f1e9', gold='#e7b65b';
const points=(n:number,cx:number,cy:number,r:number,start=-Math.PI/2)=>Array.from({length:n},(_,i)=>[cx+r*Math.cos(start+i*2*Math.PI/n),cy+r*Math.sin(start+i*2*Math.PI/n)]);
const path=(ps:number[][])=>ps.map(p=>p.join(',')).join(' ');
function Bar({x=40,y=60,width=380,ratio,label}:{x?:number;y?:number;width?:number;ratio:number;label:string}) {
 return <g><text x={x} y={y-12}>{label}</text><rect x={x} y={y} width={width} height={30} fill={pale} stroke={ink}/><rect x={x} y={y} width={width*Math.max(0,Math.min(1,ratio))} height={30} fill={green}/></g>;
}
function FractionStrip({numerator,denominator,y,label}:{numerator:number;denominator:number;y:number;label:string}) {
 const wholes=Math.max(1,Math.ceil(numerator/denominator)),w=360/wholes;
 return <g><text x="35" y={y-12}>{label}</text>{Array.from({length:denominator*wholes},(_,i)=><rect key={i} x={35+i*w/denominator} y={y} width={w/denominator} height={32} fill={i<numerator?green:'white'} stroke={ink} strokeWidth={i%denominator===0?2:0.7}/>)}{Array.from({length:wholes},(_,i)=><text key={i} x={35+(i+0.5)*w} y={y+53} textAnchor="middle">1つ分</text>)}</g>;
}
function Pie({ratio}:{ratio:number}) {
 const x=350,y=205,r=55,angle=ratio*2*Math.PI;
 return <g><circle cx={x} cy={y} r={r} fill={pale} stroke={ink}/>{ratio>=1?<circle cx={x} cy={y} r={r} fill={green}/>:ratio>0&&<path d={`M ${x} ${y} L ${x} ${y-r} A ${r} ${r} 0 ${ratio>0.5?1:0} 1 ${x+r*Math.sin(angle)} ${y-r*Math.cos(angle)} Z`} fill={green}/>}<text x={x} y={y+r+22} textAnchor="middle">円全体で100％</text></g>;
}
/** Pure figure: static reading and interactive observation share geometry, never controls. */
export function MathDiagram({lab,n}:{lab:Grade5Lab;n:number}) {
 const {kind,a,b}=lab;
 const result=labResult(lab,n);
 if(kind==='multiply') return <DecimalMultiplyDiagram lab={lab} n={n}/>;
 if(kind==='place-step') return <DecimalShiftDiagram lab={lab} n={n}/>;
 if(kind==='divisors') return <DivisorDiagram lab={lab} n={n}/>;
 if(kind==='division-meaning') return <DivisionMeaning index={n}/>;
 if(kind==='division-method') return <DivisionMethod index={n}/>;
 if(kind==='remainder') return <RemainderFigure length={n}/>;
 if(kind==='reduction'||kind==='common-denominator') return <FractionReasoning kind={kind} n={n}/>;
 if(kind==='triangle-angles') return <TriangleAngles a={n} b={a}/>;
 if(kind==='polygon-angles') return <PolygonAngles n={n}/>;
 if(kind==='circle-bounds') return <CircleBounds diameter={n}/>;
 if(kind==='construction') return <ConstructionPicture method={n} step={4}/>;
 let drawing;
 if(kind==='parity') drawing=<g>{Array.from({length:n},(_,i)=><g key={i}><circle cx={55+Math.floor(i/2)%6*65} cy={65+(i%2)*32+Math.floor(i/12)*90} r="12" fill={i===n-1&&n%2?gold:green} stroke={ink}/>{i%2===0&&i+1<n&&<rect x={37+Math.floor(i/2)%6*65} y={45+Math.floor(i/12)*90} width="36" height="70" rx="10" fill="none" stroke={ink}/>}</g>)}<text x="35" y="270">2個ずつの組。黄色は余った1個です。</text></g>;
 else if(kind==='place') {
  const value=f(a*10**n),[whole,decimal='']=value.split('.'),digits=(whole.padStart(5,' ') + decimal.padEnd(4,' ')).split('');
  drawing=<g><text x="30" y="40">もとの数 {a} → {value}</text>{['万','千','百','十','一','1/10','1/100','1/1000','1/10000'].map((label,i)=><g key={label}><rect x={20+i*50} y="90" width="50" height="100" fill={i<5?pale:'white'} stroke={ink}/><text x={45+i*50} y="115" fontSize="11" textAnchor="middle">{label}</text><text x={45+i*50} y="160" fontSize="24" textAnchor="middle">{digits[i]}</text></g>)}<text x="270" y="167" fontSize="24" textAnchor="middle">.</text><text x="30" y="240">左隣の位は10倍。右隣の位は1/10。</text></g>;
 }
 else if(['fraction','decimal-fraction','equivalent','compare','fraction-add','fraction-subtract'].includes(kind)) {
  if(kind==='fraction')drawing=<><FractionStrip numerator={a} denominator={n} y={70} label={`${a}/${n}：同じ全体を${n}等分した${a}個分`}/><text x="35" y="210">1つ分の大きさを固定して、区切りを見ます。</text></>;
  else if(kind==='decimal-fraction')drawing=<><FractionStrip numerator={n} denominator={10} y={65} label={`${f(n/10)} は ${n}/10`}/><FractionStrip numerator={n/gcd(n,10)} denominator={10/gcd(n,10)} y={180} label={`${n/gcd(n,10)}/${10/gcd(n,10)}：色のついた長さは同じ`}/></>;
  else if(kind==='equivalent')drawing=<><FractionStrip numerator={a} denominator={b} y={65} label={`${a}/${b}`}/><FractionStrip numerator={a*n} denominator={b*n} y={180} label={`${a*n}/${b*n}：選んだ面積は同じ`}/></>;
  else if(kind==='compare')drawing=<><FractionStrip numerator={n*4} denominator={12} y={65} label={`${n}/3 を12等分で表す`}/><FractionStrip numerator={9} denominator={12} y={180} label="3/4 を12等分で表す"/></>;
  else if(kind==='fraction-add')drawing=<><FractionStrip numerator={n*4} denominator={12} y={55} label={`${n}/3 は ${n*4}/12`}/><FractionStrip numerator={n*4+3} denominator={12} y={170} label="1/4（3/12）を加えた量"/></>;
  else drawing=<><FractionStrip numerator={9} denominator={12} y={65} label="もとの3/4（9/12）"/><FractionStrip numerator={9-n*2} denominator={12} y={180} label={`${n}/6（${n*2}/12）を取り去った残り`}/></>;
 }
 else if(kind==='congruence') drawing=<><g transform="translate(50,100)"><polygon points="0,90 120,90 0,0" fill={pale} stroke={ink}/><text x="-18" y="108">A</text><text x="124" y="105">B</text><text x="-15" y="-8">C</text><text x="40" y="115">4cm</text><text x="-5" y="46" textAnchor="end">3cm</text><text x="55" y="30">5cm</text></g><g transform={`translate(340,150) rotate(${n}) translate(-40,-30)`}><polygon points="0,90 120,90 0,0" fill={green} stroke={ink}/><text x="-18" y="108">D</text><text x="124" y="105">E</text><text x="-15" y="-8">F</text></g><text x="30" y="280">動かしても辺の長さ・角の大きさは変わりません。</text></>;
 else if(kind==='triangle-angles') {
  const scale=250/(Math.sin(n*Math.PI/180)+Math.sin(a*Math.PI/180)),height=scale*Math.sin(n*Math.PI/180)*Math.sin(a*Math.PI/180);
  const base=height/Math.tan(n*Math.PI/180)+height/Math.tan(a*Math.PI/180),x=100+height/Math.tan(n*Math.PI/180);
  drawing=<><polygon points={`100,240 ${100+base},240 ${x},${240-height}`} fill={pale} stroke={ink}/><text x="75" y="265">A {n}°</text><text x={100+base} y="265">B {a}°</text><text x={x} y={225-height} textAnchor="middle">C {180-n-a}°</text></>;
 }
 else if(kind==='polygon-angles'||kind==='polygon') {const ps=points(n,240,150,100);drawing=<><polygon points={path(ps)} fill={pale} stroke={ink}/>{kind==='polygon'?<><circle cx="240" cy="150" r="100" fill="none" stroke={ink} strokeDasharray="4 4"/>{ps.map((p,i)=><line key={i} x1="240" y1="150" x2={p[0]} y2={p[1]} stroke={green}/>)}<circle cx="240" cy="150" r="4" fill={ink}/><text x="240" y="280" textAnchor="middle">中心の周りを等分：{f(360/n)}度ずつ（表示は概数の場合あり）</text></>:ps.slice(2,-1).map((p,i)=><line key={i} x1={ps[0][0]} y1={ps[0][1]} x2={p[0]} y2={p[1]} stroke={ink} strokeDasharray="5 4"/>)}</>;}
 else if(kind==='circle') {const r=n*3;drawing=<><circle cx="240" cy="145" r={r} fill={pale} stroke={ink} strokeWidth="3"/><line x1={240-r} y1="145" x2={240+r} y2="145" stroke={ink}/><circle cx="240" cy="145" r="3" fill={ink}/><text x="240" y="135" textAnchor="middle">直径 {n}cm</text><text x="240" y="280" textAnchor="middle">外側を一周：円周 約{f(n*3.14)}cm</text></>;}
 else if(kind==='prism') {const top=points(n,230,85,75),bottom=top.map(([x,y])=>[x,y+120]);drawing=<><polygon points={path(bottom)} fill={pale} stroke={ink} strokeDasharray="5 4"/>{top.map((p,i)=><line key={i} x1={p[0]} y1={p[1]} x2={bottom[i][0]} y2={bottom[i][1]} stroke={ink}/>)}<polygon points={path(top)} fill={green} stroke={ink}/><text x="340" y="80">底面</text><text x="340" y="170">側面</text><text x="35" y="285">角柱の見取図（奥行きは模式的に表しています）</text></>;}
 else if(kind==='prism-net') {const side=42,r=side/(2*Math.sin(Math.PI/n)),apothem=r*Math.cos(Math.PI/n),ps=points(n,90,125-apothem,r,Math.PI/2-Math.PI/n);drawing=<>{Array.from({length:n},(_,i)=><rect key={i} x={69+i*side} y="125" width={side} height="85" fill={pale} stroke={ink}/>)}<polygon points={path(ps)} fill={green} stroke={ink}/><polygon points={path(ps.map(([x,y])=>[x,335-y]))} fill={green} stroke={ink}/><text x="345" y="90">底面</text><text x="345" y="170">側面</text></>;}
 else if(kind.startsWith('area-')) {
  const h=n*20,base=a*25,top=b*25,x=85,y=250;
  drawing=kind==='area-trapezoid'?<><polygon points={`${x},${y} ${x+top},${y} ${x+top-30},${y-h} ${x+top-30-base},${y-h}`} fill={pale} stroke={ink}/><line x1={x+top-30} x2={x+top-30} y1={y} y2={y-h} stroke={ink} strokeDasharray="4 4"/><text x={x+top-20} y={y-h/2}>{n}m</text><text x={x+top/2} y={y+25} textAnchor="middle">下底 {b}m</text><text x={x+top-30-base/2} y={y-h-12} textAnchor="middle">上底 {a}m</text></>:<><polygon points={`${x},${y} ${x+base},${y} ${x+base+40},${y-h} ${x+40},${y-h}`} fill={kind==='area-triangle'?'none':pale} stroke={ink} strokeDasharray={kind==='area-triangle'?'5 4':undefined}/>{kind==='area-triangle'&&<polygon points={`${x},${y} ${x+base},${y} ${x+40},${y-h}`} fill={green} stroke={ink}/>}<line x1={x+40} x2={x+40} y1={y} y2={y-h} stroke={ink} strokeDasharray="4 4"/><path d={`M ${x+40} ${y-12} h 12 v 12`} fill="none" stroke={ink}/><text x={x+45} y={y-h/2}>高さ {n}cm</text><text x={x+base/2} y={y+25} textAnchor="middle">底辺 {a}cm</text></>;
 }
 else if(kind==='volume') {const h=Math.min(155,n*12),x=120,y=240,w=160,d=65;drawing=<><polygon points={`${x},${y} ${x+w},${y} ${x+w+d},${y-45} ${x+d},${y-45}`} fill="white" stroke={ink}/><polygon points={`${x},${y} ${x+w},${y} ${x+w},${y-h} ${x},${y-h}`} fill={pale} stroke={ink}/><polygon points={`${x+w},${y} ${x+w+d},${y-45} ${x+w+d},${y-45-h} ${x+w},${y-h}`} fill={green} stroke={ink}/><polygon points={`${x},${y-h} ${x+w},${y-h} ${x+w+d},${y-45-h} ${x+d},${y-45-h}`} fill={pale} stroke={ink}/><text x={x+w/2} y={y+25}>{a}cm</text><text x={x+w+d+5} y={y-15}>{b}cm</text><text x={x-65} y={y-h/2}>{n}cm</text><text x="30" y="25">縦・横・高さ（見取図は縮尺を統一していません）</text></>;}
 else if(['graph','percent','discount','graph-compare'].includes(kind)) {
  const ratio=kind==='discount'||kind==='graph-compare'?n/100:n/a;
  drawing=kind==='graph-compare'?<><Bar ratio={0.4} label="A組 全体20人：40％" y={70}/><Bar ratio={ratio} label={`B組 全体30人：${n}％`} y={170}/><text x="40" y="260">同じ長さの帯がそれぞれの全体（100％）。</text></>:<><Bar ratio={ratio} label={kind==='discount'?`定価${a}円の${n}％が値引き`:`全体${a}人のうち${n}人（${f(ratio*100)}％）`} y={70}/><text x="40" y="125">0％</text><text x="380" y="125">100％</text><Pie ratio={ratio}/><text x="40" y="190">緑：対象の部分</text><text x="40" y="220">薄緑：残りの部分</text></>;
 }
 else if(kind==='mean') {const vals=[a,b,n],max=Math.max(...vals,1),avg=(a+b+n)/3,scale=150/max;drawing=<>{vals.map((v,i)=><g key={i}><rect x={65+i*115} y={230-v*scale} width="65" height={v*scale} fill={green}/><text x={97+i*115} y="255" textAnchor="middle">{i+1}回目</text><text x={97+i*115} y={220-v*scale} textAnchor="middle">{f(v)}</text></g>)}<line x1="40" x2="420" y1={230-avg*scale} y2={230-avg*scale} stroke={ink} strokeDasharray="5 4"/><text x="35" y="30">点線：ならした高さ（平均 約{f(avg)}{lab.unit}）</text><line x1="40" x2="420" y1="230" y2="230" stroke={ink}/><text x="22" y="235">0</text></>;}
 else if(kind==='survey')drawing=<><rect x="40" y="70" width="180" height="100" fill={green} stroke={ink}/><rect x="250" y="70" width="180" height="100" fill={n?pale:'white'} stroke={ink} strokeDasharray={n?undefined:'5 4'}/><text x="130" y="115" textAnchor="middle">利用する人</text><text x="340" y="115" textAnchor="middle">利用しない人</text><text x="130" y="150" textAnchor="middle">調査に含める</text><text x="340" y="150" textAnchor="middle">{n?'調査に含める':'調査から抜ける'}</text><text x="35" y="230">調べる相手によって、分かる範囲が変わります。</text></>;
 else if(kind==='survey-chart')drawing=<><text x="35" y="35">練習用の架空データ：10、20、30</text>{n===2?<><Bar ratio={1/6} label="最初の項目10は全体60の約16.7％" y={100}/><Pie ratio={1/6}/></>:<><line x1="70" x2="410" y1="240" y2="240" stroke={ink}/><line x1="70" x2="70" y1="60" y2="240" stroke={ink}/>{[0,10,20,30].map(v=><text key={v} x="60" y={244-v*5} textAnchor="end">{v}</text>)}{[10,20,30].map((v,i)=><g key={i}>{n===0?<rect x={100+i*100} y={240-v*5} width="50" height={v*5} fill={green}/>:<circle cx={125+i*100} cy={240-v*5} r="5" fill={ink}/>}<text x={125+i*100} y="265" textAnchor="middle">{n===0?['物語','科学','歴史'][i]:`${i+4}月`}</text></g>)}{n===1&&<polyline points="125,190 225,140 325,90" fill="none" stroke={ink} strokeWidth="3"/>}<text x="80" y="65">{n===0?'人数（人）':'冊数（冊）'}</text></>}</>;
 else if(kind==='multiples') {
  const x=(minute:number)=>40+minute/lab.max*390;
  const common=Array.from({length:Math.floor(n)},(_,i)=>i+1).filter(t=>t%a===0&&t%b===0);
  drawing=<>
   {common.map(t=><g key={t} data-common-minute={t}><rect x={x(t)-10} y="65" width="20" height="155" rx="8" fill={gold} opacity="0.4"/><line x1={x(t)} x2={x(t)} y1="65" y2="220" stroke={ink} strokeDasharray="4 4"/></g>)}
   {[a,b].map((period,row)=>{const y=100+row*100;return <g key={period}>
    <text x="25" y={y-52}>{period}分ごとのベル（{period}の倍数）</text>
    <line x1="40" x2="443" y1={y} y2={y} stroke={ink} strokeWidth="3"/>
    <path d={`M 438 ${y-5} l 7 5 l -7 5`} fill="none" stroke={ink}/>
    <circle cx="40" cy={y} r="5" fill="white" stroke={ink}/><text x="40" y={y+25} textAnchor="middle">0</text>
    {Array.from({length:Math.floor(lab.max/period)},(_,i)=>(i+1)*period).map(t=><g key={t}>
     <line x1={x(t)} x2={x(t)} y1={y-5} y2={y+5} stroke={ink}/>
     {t<=n&&<><circle data-bell-minute={t} cx={x(t)} cy={y} r="7" fill={t%a===0&&t%b===0?gold:green} stroke={ink}/><text x={x(t)} y={y+25} textAnchor="middle">{t}</text></>}
    </g>)}
   </g>})}
   <line x1={x(n)} x2={x(n)} y1="63" y2="225" stroke={ink} strokeWidth="2"/>
   <text x="25" y="257">開始からの時間（分）／ 今は{n}分後</text>
   <text x="25" y="286">黄色の点と縦の帯：同時に鳴る時刻（公倍数）</text>
  </>;
 }
 else {
  const value=['relation','proportion'].includes(kind)?a*n+(kind==='relation'?b:0):kind==='multiply'?a*n:kind==='distance'?a*n:kind==='remainder'?Math.floor((n+1e-9)/a)*a:kind==='divide'?a/n:['density','speed'].includes(kind)?a/n:n;
  const base=kind==='remainder'?n:a,max=Math.max(base,value,1);
  const labels=kind==='density'?['全体の人数','1面積単位あたりの人数']:kind==='speed'?['進んだ道のり（m）','1分あたりの道のり（m）']:kind==='remainder'?['全体の長さ（m）','切り取った長さ（m）']:kind==='divide'?['全体の量','一つ分で数えた個数（単位が違います）']:['もとになる量','計算で求めた量'];
  drawing=kind==='divide'?<><text x="35" y="70">全体：{a}</text><text x="35" y="120">一つ分：{f(n)}</text><text x="35" y="170">何個分：{f(value)}（概数の場合あり）</text><text x="35" y="240">全体を一つ分の大きさで数えます。</text></>:<><Bar ratio={base/max} label={`${labels[0]}：${f(base)}`} y={70}/><Bar ratio={value/max} label={`${labels[1]}：${f(value)}`} y={180}/><text x="35" y="270">同じ目盛りで大きさを比べています。</text></>;
 }
 return <figure className="g5-diagram"><svg viewBox="0 0 480 310" role="img" aria-label={result.detail}>{drawing}</svg><figcaption><FractionText text={result.detail}/></figcaption>{['relation','proportion'].includes(kind)&&<div className="g5-table-wrap"><table><caption>二つの量の対応表</caption><thead><tr><th scope="row">{kind==='proportion'?'段数':'□に入れる数'}</th>{[...new Set([1,2,3,4,5,n])].sort((x,y)=>x-y).map(v=><th key={v} scope="col">{v}</th>)}</tr></thead><tbody><tr><th scope="row">{kind==='proportion'?'高さ（cm）':'△の値'}</th>{[...new Set([1,2,3,4,5,n])].sort((x,y)=>x-y).map(v=><td key={v}>{a*v+(kind==='relation'?b:0)}</td>)}</tr></tbody></table></div>}</figure>;
}
export default function MathLab({lab}:{lab:Grade5Lab}) {
 const [n,setN]=useState(lab.initial),id=useId(),result=labResult(lab,n);
 const buttonKinds=['division-meaning','division-method','remainder','reduction','common-denominator','circle-bounds'];
 const stepped=buttonKinds.includes(lab.kind);
 if(lab.kind==='construction') return <ConstructionLab/>;
 const isPlace=lab.kind==='place-step'||lab.kind==='place';
 const displayed=isPlace?(n===0?'もとの数（1倍）':`${n<0?'1/':''}${10**Math.abs(n)}倍（小数点は${n<0?'左':'右'}へ${Math.abs(n)}つ）`):`${f(n)}${lab.unit}`;
 return <section>
  <h2>条件を変えて確かめよう</h2><ContentParagraph>{lab.task}</ContentParagraph>
  <p>まず結果を予想してから動かし、変わったところと変わらないところを説明してみよう。</p>
  {isPlace?<div className="g5-place-controls">
   <ContentParagraph aria-live="polite" data-place-exponent={n}>もとの数{lab.a}に対する倍率：<strong>{displayed}</strong></ContentParagraph>
   <p>1回押すと、今の数の小数点が一つ動きます。</p>
   <div className="button-row">
    <button type="button" className="secondary" disabled={n<=lab.min} onClick={()=>setN(v=>Math.max(lab.min,v-1))}>← 左へ一つ（×1/10）</button>
    <button type="button" className="secondary" disabled={n>=lab.max} onClick={()=>setN(v=>Math.min(lab.max,v+1))}>右へ一つ（×10） →</button>
   </div>
  </div>:lab.kind==='multiply'?<div className="g5-multiply-controls">
   <ContentParagraph aria-live="polite" data-multiply-control={f(n)}>かける数：<strong>{f(n)}</strong>（{f(n)}個分）</ContentParagraph>
   <div className="button-row"><button type="button" className="secondary" disabled={n<=lab.min} onClick={()=>setN(v=>Math.max(lab.min,Number((v-lab.step).toFixed(1))))}>0.1小さくする</button><button type="button" className="secondary" disabled={n>=lab.max} onClick={()=>setN(v=>Math.min(lab.max,Number((v+lab.step).toFixed(1))))}>0.1大きくする</button></div>
   <div className="button-row">{[0.2,1,1.5].map(v=><button type="button" className="secondary" key={v} aria-pressed={n===v} onClick={()=>setN(v)}>{v}個分にする</button>)}</div>
  </div>:stepped?<div className="g5-step-controls">
   <ContentParagraph aria-live="polite" data-lab-step={f(n)} data-lab-step-size={lab.step}>現在の条件：{lab.kind==='remainder'?`${f(n)}m`:lab.kind==='division-meaning'?['10 ÷ 0.1','10 ÷ 1','10 ÷ 10'][n]:lab.kind==='reduction'?`公約数${[1,2,3,6][n]}`:lab.kind==='common-denominator'?`共通の分母${12*n}`:lab.kind==='division-method'?`例${n+1}`:`直径${n}cm`}</ContentParagraph>
   <div className="button-row"><button type="button" className="secondary" disabled={n<=lab.min} onClick={()=>setN(v=>Math.max(lab.min,Number((v-lab.step).toFixed(6))))}>一つ戻す</button><button type="button" className="secondary" disabled={n>=lab.max} onClick={()=>setN(v=>Math.min(lab.max,Number((v+lab.step).toFixed(6))))}>一つ進める</button></div>
   {lab.kind==='division-meaning'&&<div className="button-row">{[0.1,1,10].map((d,i)=><button type="button" className="secondary" key={d} aria-pressed={n===i} onClick={()=>setN(i)}>{d}でわる</button>)}</div>}
   {lab.kind==='division-method'&&<label>計算例を選ぶ<select aria-label="計算例を選ぶ" value={n} onChange={e=>setN(Number(e.target.value))}>{['3.6 ÷ 0.6','24 ÷ 0.2','5.4 ÷ 2','3.6 ÷ 0.06','2.52 ÷ 0.6'].map((v,i)=><option key={v} value={i}>{v}</option>)}</select></label>}
  </div>:<label className="g5-slider" htmlFor={id}><ContentLabel>{lab.label}</ContentLabel>：<strong>{displayed}</strong><input id={id} type="range" min={lab.min} max={lab.max} step={lab.step} value={n} aria-valuetext={displayed} onChange={e=>setN(Number(e.target.value))}/></label>}
  {lab.kind==='division-method'?<DivisionMethod index={n} interactive/>:lab.kind==='remainder'?<RemainderFigure length={n} interactive/>:<MathDiagram lab={lab} n={n}/>}<div aria-live="polite">{result.formula&&<CalculationSteps text={result.formula}/>}<ContentParagraph math>{result.detail}</ContentParagraph></div>
  <button type="button" className="secondary" onClick={()=>setN(lab.initial)}>最初の条件に戻す</button>
 </section>;
}
