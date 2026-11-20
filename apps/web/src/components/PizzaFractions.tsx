'use client';
import ContentParagraph from '@/components/ContentText';


import {useState} from 'react';
import MathFraction, {Equation} from './MathFraction';

export default function PizzaFractions(){
 const [pieces,setPieces]=useState(0);
 return <div className="pizza-discovery">
  <h2>ピザ1枚に、3分の1のピザは何切れ入る？</h2>
  <ContentParagraph>同じ大きさのピザを3等分した1切れは、<MathFraction n={1} d={3}/> 枚です。1切れずつ置いて、1枚になるまで数えてみよう。</ContentParagraph>
  <div className="pizza-workspace">
   <svg viewBox="0 0 240 240" role="img" aria-label={`3等分したピザのうち${pieces}切れを置いた図`}>
    <circle cx="120" cy="120" r="106" fill="#fcfaf5" stroke="#d9cebb" strokeWidth="2"/>
    {[0,1,2].map(i=>{
     const start=(-90+i*120)*Math.PI/180,end=start+2*Math.PI/3,mid=start+Math.PI/3;
     const x=(angle:number,r:number)=>120+r*Math.cos(angle);
     const y=(angle:number,r:number)=>120+r*Math.sin(angle);
     const filled=i<pieces;
     return <g key={i}>
      <path d={`M120 120 L${x(start,100)} ${y(start,100)} A100 100 0 0 1 ${x(end,100)} ${y(end,100)} Z`} fill={filled?'#f4d482':'#fffdf8'} stroke={filled?'#ba7e38':'#cfc5b2'} strokeWidth="3" strokeDasharray={filled?undefined:'5 5'}/>
      {filled&&<><path d={`M${x(start,94)} ${y(start,94)} A94 94 0 0 1 ${x(end,94)} ${y(end,94)}`} fill="none" stroke="#d9a257" strokeWidth="10"/>
       <circle cx={x(mid-.32,72)} cy={y(mid-.32,72)} r="8" fill="#bb5e47"/><circle cx={x(mid+.3,66)} cy={y(mid+.3,66)} r="7" fill="#bb5e47"/>
       <text x={x(mid,45)} y={y(mid,45)+5} textAnchor="middle" fill="#624526" fontSize="16" fontWeight="700">{i+1}</text></>}
     </g>;
    })}
   </svg>
   <div className="pizza-controls">
    <ContentParagraph className="pizza-count" aria-live="polite">{pieces===3?'3切れで、ぴったり1枚！':`${pieces}切れ置いたよ。あと${3-pieces}切れ入るね。`}</ContentParagraph>
    <button className="primary" disabled={pieces===3} onClick={()=>setPieces(p=>Math.min(3,p+1))}>3分の1のピザを1切れ置く</button>
    <button className="secondary" onClick={()=>setPieces(0)}>はじめから試す</button>
   </div>
  </div>
  <div className="pizza-equations">
   <div><h3>1切れの量 × 何切れ分 ＝ 全部の量</h3><Equation><MathFraction n={1} d={3}/><span>× 3 ＝ 1</span></Equation><p>3分の1枚が3切れで、1枚になります。</p></div>
   <div><h3>全部の量 ÷ 1切れの量 ＝ 何切れ分</h3><Equation><span>1 ÷</span><MathFraction n={1} d={3}/><span>＝ 3</span></Equation><p>1枚には、3分の1枚が3切れ入ります。答えの3は「3枚」ではなく「3切れ分」です。</p></div>
  </div>
  <ContentParagraph>同じピザの図を、かけ算とわり算の両方で表せました。「3等分する」1 ÷ 3と、「3分の1枚が何切れ入るか」を求める1 ÷ <MathFraction n={1} d={3}/> は、たずねていることが違います。</ContentParagraph>
  <p className="source-note">ここでは図で「何切れ分か」を考えよう。分数でわる計算のしくみはUnit 6で詳しく学びます。</p>
 </div>;
}
