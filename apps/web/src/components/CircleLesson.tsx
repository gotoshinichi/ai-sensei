'use client';
import ContentParagraph from '@/components/ContentText';
import {useState} from 'react';
import CalculationSteps from './CalculationSteps';
import CircleUnroll from './CircleUnroll';
import PiLesson from './PiLesson';

export const circleArea=(radius:number)=>Math.round(radius*radius*314)/100;
const fmt=(value:number)=>String(Math.round(value*100)/100);

export function CirclePicture({radius=3,diameter=false,unit='cm',outer=0}:{radius?:number;diameter?:boolean;unit?:string;outer?:number}){
 const scale=12,r=radius*scale,R=(radius+outer)*scale,cx=180,cy=150;
 return <svg viewBox="0 0 360 300" role="img" aria-label={outer?`花だんの半径${radius}${unit}、小道の幅${outer}${unit}。茶色が小道。`:`円の半径${radius}${unit}、直径${2*radius}${unit}。緑色が内側の広さ。`}>
 {outer>0&&<circle cx={cx} cy={cy} r={R} fill="#edd4a7" stroke="#93651d" strokeWidth="2"/>}
 <circle cx={cx} cy={cy} r={r} fill="#d7e9dd" stroke="#367a5b" strokeWidth="2"/>
 <circle cx={cx} cy={cy} r="3" fill="#294d3a"/><text x={cx-16} y={cy+20}>O</text>
 <line x1={diameter?cx-r:cx} x2={cx+r} y1={cy} y2={cy} stroke="#205b80" strokeWidth="3"/>
 <text x={diameter?cx:cx+r/2} y={cy-10} textAnchor="middle" fontSize="14">{diameter?'直径':'半径'} {diameter?radius*2:radius} {unit}</text>
 {outer>0&&<><line x1={cx} x2={cx} y1={cy-r} y2={cy-R} stroke="#93651d" strokeWidth="3"/><text x={cx+8} y={cy-R-8} fontSize="14">小道の幅 {outer} {unit}</text><text x={cx} y={cy+r/2+8} textAnchor="middle" fontSize="14">花だん</text></>}
 </svg>;
}

export function CircleIntro(){return <figure className="fraction-area circle-visual"><figcaption>花だんと小道を、真上から見てみよう</figcaption><CirclePicture radius={4} diameter outer={1} unit="m"/><p>緑は花だん、周りの茶色は小道です。求めるのは茶色の部分の広さです。</p></figure>}

export function CirclePieces({count=8}:{count?:number}){
 const r=85,a=r*Math.sin(Math.PI/count),h=r*Math.cos(Math.PI/count);
 const sector=(cx:number,cy:number,start:number,end:number)=>`M${cx} ${cy} L${cx+r*Math.cos(start)} ${cy+r*Math.sin(start)} A${r} ${r} 0 0 1 ${cx+r*Math.cos(end)} ${cy+r*Math.sin(end)} Z`;
 return <div className="circle-pieces"><h3>① 円を{count}等分する</h3><svg viewBox="0 0 360 230" role="img" aria-label={`円を中心から${count}等分。上下に並べる2組を緑と茶色で表示。`}>
 {Array.from({length:count},(_,i)=><path key={i} d={sector(180,110,2*Math.PI*i/count,2*Math.PI*(i+1)/count)} fill={i<count/2?'#bedcc9':'#edd4a7'} stroke="white" strokeWidth="1"/>)}
 <line x1="180" x2="265" y1="110" y2="110" stroke="#315743"/><text x="205" y="103" fontSize="14">半径</text>
 </svg><h3>② 向きを交互にして、同じ切れ端を並べる</h3><svg viewBox="0 0 360 180" role="img" aria-label={`${count}個の切れ端を交互に並べた図。細かくするほど上下のでこぼこが小さくなる。`}>
 <g transform={`translate(${(360-(count+1)*a)/2} 25)`}>{Array.from({length:count/2},(_,i)=><g key={i}><path d={`M${(2*i+1)*a} ${h} L${2*i*a} 0 A${r} ${r} 0 0 1 ${(2*i+2)*a} 0 Z`} fill="#bedcc9" stroke="#5a7d65" strokeWidth="0.5"/><path d={`M${(2*i+2)*a} 0 L${(2*i+3)*a} ${h} A${r} ${r} 0 0 1 ${(2*i+1)*a} ${h} Z`} fill="#edd4a7" stroke="#93651d" strokeWidth="0.5"/></g>)}</g>
 <text x="180" y="155" textAnchor="middle" fontSize="14">細かくすると、横は円周の半分に近づく</text>
 </svg><p>まだ曲線が残っているので、今の図は正確な長方形ではありません。切れ数を増やすほど、縦が半径、横が円周の半分の長方形に近づきます。</p></div>;
}

export default function CircleLesson({mode,interactive=false}:{mode:string;interactive?:boolean}){
 const [radius,setRadius]=useState(mode==='circle-park'?4:3),[diameter,setDiameter]=useState(false),[count,setCount]=useState(8),[factor,setFactor]=useState(2),[width,setWidth]=useState(1);
 if(mode==='circle-pi')return <PiLesson interactive={interactive}/>;
 if(mode==='circle-rearrange')return <figure className="fraction-area circle-visual"><figcaption>面積を変えずに、計算できる形へ</figcaption>{interactive&&<label>円の切れ数<select value={count} onChange={e=>setCount(Number(e.target.value))}>{[8,16,32,64].map(n=><option key={n} value={n}>{n}等分</option>)}</select></label>}<CirclePieces count={interactive?count:16}/><div className="formula-panel"><CalculationSteps inlineChain text={'円周 ＝ 半径 × 2 × 3.14\n円周の半分 ＝ 半径 × 3.14\n円の面積 ＝ 半径 × 半径 × 3.14'}/></div><p>長方形の「縦×横」にあてはめた式です。並べ替えで面積が変わらないことが、公式につながっています。</p>{interactive&&<CircleUnroll/>}</figure>;
 if(mode==='circle-scale')return <figure className="fraction-area circle-visual"><figcaption>長さが変わると、広さはどう変わる？</figcaption>{interactive&&<label>半径の倍率<select value={factor} onChange={e=>setFactor(Number(e.target.value))}>{[0.5,1,2,3].map(f=><option value={f} key={f}>{f===0.5?'1/2':f}倍</option>)}</select></label>}<div className="ratio-picture-pair"><div><h3>もとの円：半径2 cm</h3><CirclePicture radius={2}/><p>面積 12.56 cm²</p></div><div><h3>半径を{factor===0.5?'半分':`${factor}倍`}にした円</h3><CirclePicture radius={2*factor}/><ContentParagraph>面積 {circleArea(2*factor)} cm²</ContentParagraph></div></div><p>左右は同じ縮尺です。半径だけでなく、色のついた部分の広さを比べましょう。</p><div className="formula-panel"><CalculationSteps text={`${2*factor} × ${2*factor} × 3.14 = ${circleArea(2*factor)}`}/><CalculationSteps inlineChain text={`${factor} × ${factor} = ${factor*factor}`}/><ContentParagraph>半径が{factor}倍なら、面積は{factor*factor}倍です。</ContentParagraph></div></figure>;
 if(mode==='circle-park')return <figure className="fraction-area circle-visual"><figcaption>大きい円から、花だんを取りのぞこう</figcaption>{interactive&&<><label>花だんの半径：{radius} m<input type="range" min="2" max="6" value={radius} onChange={e=>setRadius(Number(e.target.value))}/></label><label>小道の幅：{width} m<input type="range" min="1" max="3" value={width} onChange={e=>setWidth(Number(e.target.value))}/></label></>}<CirclePicture radius={radius} outer={width} unit="m"/><p>小道の幅は、花だんのふちから外側までの長さです。花だんの半径に、幅を1回足します。</p><div className="formula-panel"><h3>① 外側の半径を求める</h3><CalculationSteps inlineChain text={`${radius} + ${width} = ${radius+width}`}/><ContentParagraph>外側の半径は{radius+width} m</ContentParagraph><h3>② 大きい円の面積を求める</h3><CalculationSteps text={`${radius+width} × ${radius+width} × 3.14 = ${circleArea(radius+width)}`}/><ContentParagraph>大きい円の面積は{circleArea(radius+width)} m²</ContentParagraph><h3>③ 花だんの面積を引く</h3><CalculationSteps text={`${circleArea(radius+width)} − ${radius} × ${radius} × 3.14 = ${circleArea(radius+width)} − ${circleArea(radius)} = ${fmt(circleArea(radius+width)-circleArea(radius))}`}/><ContentParagraph>答え　小道の面積は{fmt(circleArea(radius+width)-circleArea(radius))} m²</ContentParagraph></div><p>花だんと小道の面積を足すと、大きい円の面積に戻ります。</p>{!interactive&&<><h3>半円の広さも、円全体から考えよう</h3><svg viewBox="0 0 360 150" role="img" aria-label="半径6 cmの半円。円全体の半分を色付け。"><path d="M90 110 A90 90 0 0 1 270 110 Z" fill="#d7e9dd" stroke="#367a5b" strokeWidth="2"/><line x1="180" x2="270" y1="110" y2="110" stroke="#205b80" strokeWidth="3"/><text x="198" y="103">6 cm</text></svg><CalculationSteps text="6 × 6 × 3.14 ÷ 2 = 113.04 ÷ 2 = 56.52"/><p>答え　半円の面積は56.52 cm²</p></>}</figure>;
 const parts=mode==='circle-parts';
 return <figure className="fraction-area circle-visual"><figcaption>{parts?'線の長さと、色のついた部分の広さ':'まず半径を確認しよう'}</figcaption>{interactive&&<><label>{diameter?'直径':'半径'}：{diameter?radius*2:radius} cm<input type="range" min="1" max="8" value={radius} onChange={e=>setRadius(Number(e.target.value))}/></label><div className="button-row"><button type="button" className="secondary" aria-pressed={!diameter} onClick={()=>setDiameter(false)}>半径を表示</button><button type="button" className="secondary" aria-pressed={diameter} onClick={()=>setDiameter(true)}>直径を表示</button></div></>}<CirclePicture radius={radius} diameter={diameter}/>{parts?<><p>青い線は長さ、緑色の内側は広さを表します。中心Oから円周までは半径です。</p><CalculationSteps inlineChain text={`直径 ＝ ${radius} × 2 ＝ ${2*radius}\n半径 ＝ ${2*radius} ÷ 2 ＝ ${radius}`}/><ContentParagraph>半径は{radius} cm、直径は{2*radius} cmです。円を大きくしても、この関係は変わりません。</ContentParagraph></>:<div className="formula-panel">{diameter&&<><p>直径を2でわって、半径を求めます。</p><CalculationSteps inlineChain text={`${2*radius} ÷ 2 = ${radius}`}/></>}<p>半径を2回かけ、円周率3.14をかけます。</p><CalculationSteps text={`${radius} × ${radius} × 3.14 = ${radius*radius} × 3.14 = ${circleArea(radius)}`}/><ContentParagraph>答え　{circleArea(radius)} cm²</ContentParagraph>{!interactive&&<><h3>直径10 cmなら、半径から求めよう</h3><CalculationSteps inlineChain text="10 ÷ 2 = 5"/><CalculationSteps text="5 × 5 × 3.14 = 25 × 3.14 = 78.5"/><p>答え　78.5 cm²</p></>}</div>}<p>図は長さの関係を表す説明図です。画面を定規で測るのではなく、表示された数値を使いましょう。</p></figure>;
}
