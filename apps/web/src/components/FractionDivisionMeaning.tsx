'use client';
import ContentParagraph from '@/components/ContentText';

import {useState} from 'react';
import MathFraction,{Equation,FractionResult} from './MathFraction';
import {ChocolateModel,FractionText,VisualBox} from './FractionVisuals';

export function EquivalentChocolate(){
 return <div className="equivalent-chocolate">{[2,4,6].map(d=><VisualBox key={d} title={`${d}等分したうちの${d/2}つ`}><ChocolateModel parts={d} taken={d/2}/><Equation><MathFraction n={d/2} d={d}/><span>枚</span></Equation></VisualBox>)}</div>;
}

// Every row uses the same one-bar scale, including the single piece used as the unit.
export function DivisionPicture({a,b,c,d,reveal=true}:{a:number;b:number;c:number;d:number;reveal?:boolean}){
 const amount=a/b,unit=c/d,count=amount/unit,groups=Math.ceil(count-1e-9);
 const width=360;
 return <VisualBox title="黒い枠全体が板チョコ1枚。茶色がある量です">
  <svg viewBox="0 0 400 205" role="img" aria-label={`${b}分の${a}枚の中に、${d}分の${c}枚が何個分入るか`} style={{width:'100%',maxWidth:560,display:'block',margin:'auto'}}>
   <text x="20" y="22">① もとの量（わられる数）</text>
   <rect x="20" y="34" width={width} height="48" fill="#fff" stroke="#302920" strokeWidth="2"/>
   <rect x="20" y="34" width={width*amount} height="48" fill="#975e37"/>
   {Array.from({length:b-1},(_,i)=><line key={i} x1={20+width*(i+1)/b} x2={20+width*(i+1)/b} y1="34" y2="82" stroke="#302920"/>)}
   <text x="20" y="112">② 1個分の大きさ（わる数）</text>
   <rect x="20" y="125" width={width} height="48" fill="#fff" stroke="#302920" strokeWidth="2"/>
   <rect x="20" y="125" width={width*unit} height="48" fill="#e8c7a8" stroke="#086776" strokeWidth="3"/>
   <text x="20" y="197">白い部分は、量に含めません。</text>
  </svg>
  <ContentParagraph math>{`もとの量は${a}/${b}枚。青い枠の${c}/${d}枚を「1個分」として数えます。`}</ContentParagraph>
  {reveal&&<><svg viewBox="0 0 400 105" role="img" aria-label={`もとの量を1個分ずつ区切った図：${a*d}/${b*c}個分`} style={{width:'100%',maxWidth:560,display:'block',margin:'auto'}}>
   <rect x="20" y="10" width={width} height="48" fill="white" stroke="#302920" strokeWidth="2"/>
   {Array.from({length:groups},(_,i)=>{const part=Math.min(unit,amount-i*unit);return <g key={i}><rect x={20+i*unit*width} y="10" width={part*width} height="48" fill={i%2?'#e8c7a8':'#975e37'} stroke="#086776" strokeWidth="2"/><text x={20+(i*unit+part/2)*width} y="84" textAnchor="middle" fontSize="14">{part<unit-1e-9?'一部分':`${i+1}個目`}</text></g>})}
  </svg>{a*d%(b*c)!==0&&<ContentParagraph>完全な大きさが{Math.floor(count)}個分と、青い枠の <FractionResult n={a*d%(b*c)} d={b*c}/> 個分にあたる一部分があります。</ContentParagraph>}<Equation><FractionResult n={a} d={b}/><span>÷</span><MathFraction n={c} d={d}/><span>＝</span><FractionResult n={a*d} d={b*c}/></Equation><ContentParagraph>答えは <FractionResult n={a*d} d={b*c}/> 個分です。板チョコの枚数ではなく、青い枠の大きさを何個分取れるかを表します。</ContentParagraph></>}
 </VisualBox>;
}

function ReciprocalRule({a,b,c,d}:{a:number;b:number;c:number;d:number}){
 return <div className="reading-takeaway"><strong>計算のルール：分数でわるときは、わる数を逆数にしてかける</strong><p>わられる数はそのまま。÷を×に変え、わる数だけ分子と分母を入れかえます。</p><Equation><FractionResult n={a} d={b}/><span>÷</span><MathFraction n={c} d={d}/></Equation><Equation><span>＝</span><FractionResult n={a} d={b}/><span>×</span><MathFraction n={d} d={c}/></Equation><Equation><span>＝</span><FractionResult n={a*d} d={b*c}/></Equation></div>;
}

export function DivisionReading(){return <>
 <h2>① 「何個分あるか」を、わり算で求めよう</h2>
 <p>6枚の板チョコを2枚ずつまとめると、3組できます。6 ÷ 2 ＝ 3 は「6の中に2が何個分あるか」を求める式です。わる数が分数でも、考え方は同じです。</p>
 <ContentParagraph><FractionText text="板チョコ1枚から、1/3枚の大きさを何個分取れるでしょうか。1/3枚ずつ区切ると、ちょうど3個分あります。"/></ContentParagraph>
 <DivisionPicture a={1} b={1} c={1} d={3}/>
 <h2>② もとの量が分数でも、同じように数えよう</h2>
 <ContentParagraph><FractionText text="3/4枚の中には、1/4枚が3個分あります。式は3/4 ÷ 1/4です。もとの板チョコの量が増えたのではなく、小さな1/4枚を基準に数えています。"/></ContentParagraph>
 <DivisionPicture a={3} b={4} c={1} d={4}/>
 <h2>③ ちょうど整数個にならないこともある</h2>
 <DivisionPicture a={3} b={4} c={1} d={2}/>
 <ContentParagraph><FractionText text="1/2枚を1個分取ると、1/4枚が残ります。この残りは、1個分と決めた1/2枚の半分です。だから、1個分と半個分を合わせて3/2個分です。完全な大きさの切れが2個できるわけではありません。"/></ContentParagraph>
 <h2>④ 図で考えたことを、逆数を使って計算しよう</h2>
 <ReciprocalRule a={3} b={4} c={1} d={2}/>
 <ContentParagraph><FractionText text="なぜ逆数なのでしょう。1/3枚を基準に数えると、1枚につき3個分あります。だから、÷1/3は×3になります。わる数が2/3なら、両方の量を3/2倍すると、基準の2/3が1になります。両方を同じ倍率で拡大しても、何個分あるかは変わりません。"/></ContentParagraph>
 <Equation><MathFraction n={2} d={3}/><span>×</span><MathFraction n={3} d={2}/><span>＝ 1</span></Equation>
 <ReciprocalRule a={3} b={4} c={2} d={3}/>
 </>}

export function DivisionPractice(){
 const examples=[[1,1,1,3],[3,4,1,4],[1,2,1,4],[3,4,1,2],[3,4,2,3]];
 const [choice,setChoice]=useState(0),[reveal,setReveal]=useState(false);
 const [a,b,c,d]=examples[choice];
 return <><h2>もとの量の中に、青い枠の大きさは何個分ある？</h2><p>式を選び、上の図と下の図を比べて予想しましょう。「区切って数える」を押すと、もとの量を1個分ずつ区切ります。</p>
 <div className="fraction-presets">{examples.map(([n,den,r,s],i)=><button type="button" key={i} className="secondary" aria-label={`${n}/${den} ÷ ${r}/${s}`} aria-pressed={choice===i} onClick={()=>{setChoice(i);setReveal(false)}}><FractionResult n={n} d={den}/> ÷ <MathFraction n={r} d={s}/></button>)}</div>
 <DivisionPicture a={a} b={b} c={c} d={d} reveal={reveal}/>
 <button className="primary" type="button" onClick={()=>setReveal(v=>!v)}>{reveal?'数える前に戻す':'区切って数える'}</button>
 <div aria-live="polite">{reveal&&<><ReciprocalRule a={a} b={b} c={c} d={d}/>{a*d%(b*c)!==0&&<p>最後の一部分は、青い枠の大きさより小さいので、1個分にはなりません。答えを分数で表すと、この一部分まで表せます。</p>}<p>わる数を変えたとき、1個分の大きさと、取れる個数はどう変わるでしょうか？</p></>}</div></>;
}
