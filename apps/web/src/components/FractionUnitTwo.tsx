'use client';
import ContentParagraph, {ContentLabel} from '@/components/ContentText';

import {scrollToPageTop} from '../lib/scrollToPageTop';

import {useState} from 'react';
import MathFraction,{Equation,FractionResult} from './MathFraction';
import FractionDrill from './FractionDrill';
import {unitTwoDrill} from '@/lib/fractionDrill';
import course from '../../../../content/courses/math-grade6/math-grade6-fractions/v1/course.json';

function PizzaArea({values}:{values:number[]}){
 const [a,b,c,d]=values;
 return <figure className="fraction-area">
  <figcaption>四角いピザ1枚を基準に考えよう</figcaption>
  <ContentParagraph>同じ面積の{b*d}マスに分けました。1マスは <MathFraction n={1} d={b*d}/> 枚です。</ContentParagraph>
  <div className="area-grid" style={{gridTemplateColumns:`repeat(${b},1fr)`}} role="img" aria-label={`全体${b*d}マス。もとの量は${a*d}マス。その${d}分の${c}は緑の${a*c}マス。`}>
   {Array.from({length:b*d},(_,i)=>{const original=i%b<a;return <span key={i} aria-hidden="true" className={original?(Math.floor(i/b)<c?'area-taken':'area-original'):'area-outside'}/>;})}
  </div>
  <ContentParagraph className="area-legend"><span><i className="area-original"/>青と緑：もとの量</span><span><i className="area-taken"/>緑：取った量</span><span><i className="area-outside"/>白：使わない部分</span></ContentParagraph>
  <ContentParagraph>もとの量は <MathFraction n={a} d={b}/> 枚。その{d}等分の{c}つ分は、緑の{a*c}マスなので <MathFraction n={a*c} d={b*d}/> 枚（<FractionResult n={a*c} d={b*d}/> 枚）です。</ContentParagraph>
 </figure>;
}

export default function FractionUnitTwo({onStage}:{onStage:(step:number)=>void}){
 const [step,setStep]=useState(0),[values,setValues]=useState([3,4,1,2]);
 const [meaning,setMeaning]=useState(''),[size,setSize]=useState(''),[checked,setChecked]=useState(false);
 const [memo,setMemo]=useState('');
 const [a,b,c,d]=values;
 const go=(next:number)=>{setStep(next);onStage(next);scrollToPageTop()};
 const change=(i:number,value:number)=>setValues(old=>{const next=[...old];next[i]=value;if(i===1)next[0]=Math.min(next[0],value);if(i===3)next[2]=Math.min(next[2],value);return next;});
 return <section className="fraction-lesson fraction-unit-one fraction-unit-two">
  <p className="eyebrow">UNIT 2</p><h1><ContentLabel>{course.units[1].title}</ContentLabel></h1><div className="goal-box">目標：<ContentLabel>{course.units[1].goal}</ContentLabel></div>
  <div className="steps">{['読んでみよう','さわってみよう','たしかめよう','計算練習10問'].map((label,i)=><button key={label} className={step===i?'current':''} aria-current={step===i?'step':undefined} onClick={()=>go(i)}>{i+1} {label}</button>)}</div>
  {step===0?<>
   <h2>「半分」は、何の半分？</h2>
   <ContentParagraph>ピザが <MathFraction n={3} d={4}/> 枚あります。その半分を食べると、食べた量は何枚でしょう。「1枚の半分」ではなく、「<MathFraction n={3} d={4}/> 枚の半分」を考えます。</ContentParagraph>
   <div className="formula-panel"><span>もとの量 × どれだけ取るか ＝ 取った量</span><Equation><MathFraction n={3} d={4}/><span>×</span><MathFraction n={1} d={2}/><span>＝</span><MathFraction n={3} d={8}/></Equation><ContentParagraph>半分を取ることは、<MathFraction n={1} d={2}/> をかけることです。</ContentParagraph></div>
   <PizzaArea values={[3,4,1,2]}/>
   <h2>図から、答えを読もう</h2>
   <ContentParagraph>ピザ全体を4列に分け、そのうち3列がもとの量です。さらに上下2つに分けると、全体は8マスになります。もとの量の半分は緑の3マス。だから <MathFraction n={3} d={8}/> 枚です。</ContentParagraph>
   <div className="reading-takeaway"><strong>分母は「もとのピザ1枚」を基準に数える</strong><p>緑は、もとの量6マスの半分ですが、ピザ1枚全体では8マスのうち3マスです。答えを「何枚」で表すときは、1枚全体と比べましょう。</p></div>
   <h2>「3分の2を取る」なら？</h2>
   <ContentParagraph><MathFraction n={3} d={4}/> 枚を3等分し、その2つ分を取ります。まず1つ分を求めてから、2倍すればよいですね。</ContentParagraph>
   <div className="formula-panel"><Equation><MathFraction n={3} d={4}/><span>×</span><MathFraction n={2} d={3}/><span>＝</span><MathFraction n={3} d={4}/><span>÷ 3 × 2 ＝</span><MathFraction n={1} d={2}/></Equation></div>
   <PizzaArea values={[3,4,2,3]}/>
   <h2>かける数と、答えの大きさ</h2>
   <p>正の量に1より小さい数をかけると、その一部分を取るので小さくなります。1をかけると、全部を取るので同じ量です。1より大きい数をかけると、もとの量をこえます。</p>
   <div className="formula-panel"><Equation><MathFraction n={3} d={4}/><span>× 1 ＝</span><MathFraction n={3} d={4}/></Equation><Equation><MathFraction n={3} d={4}/><span>× 2 ＝</span><MathFraction n={3} d={2}/></Equation></div>
   <p>このUnitでは図と意味を確かめます。分子どうし・分母どうしをかける計算のしくみは、Unit 3でさらに調べます。</p>
   <button className="primary" onClick={()=>go(1)}>図と式を動かしてみよう →</button>
  </>:step===1?<>
   <h2>どれだけのピザを、どれだけ取る？</h2><p>左の分数が「もとの量」、右の分数が「どれだけ取るか」です。左辺の数字を選ぶと、答えと緑の部分が変わります。</p>
   <div className="fraction-presets">{[{label:'4分の3の半分',v:[3,4,1,2]},{label:'4分の3の3分の2',v:[3,4,2,3]},{label:'3分の2を全部',v:[2,3,1,1]}].map(p=><button key={p.label} className="secondary" aria-pressed={p.v.every((v,i)=>values[i]===v)} onClick={()=>setValues(p.v)}><ContentLabel links={false}>{p.label}</ContentLabel></button>)}</div>
   <div className="fraction-editor"><div className="editable-equation">
    {[0,2].map((offset)=><div className="area-factor" key={offset}>{offset===2&&<span>×</span>}<div className="editable-fraction">{[offset,offset+1].map(i=><select key={i} aria-label={['もとの量の分子','もとの量の分母','取る割合の分子','取る割合の分母'][i]} value={values[i]} onChange={event=>change(i,Number(event.target.value))}>{Array.from({length:i%2===1?6:values[i+1]},(_,j)=><option key={j+1} value={j+1}>{j+1}</option>)}</select>)}</div></div>)}
    <span>＝</span><output aria-live="polite" aria-label="取った量"><FractionResult n={a*c} d={b*d}/></output>
   </div><p>単位は枚です。この図では分母1〜6、分子は分母まで。分母を小さくして分子が上回った場合は、分子も同じ数に調整します。</p></div>
   <PizzaArea values={values}/>
   <div className="reading-takeaway"><strong>今の式を言葉で表すと</strong><ContentParagraph><MathFraction n={a} d={b}/> 枚を{d}等分して、その{c}つ分を取ることです。{c===d?'全部を取るので、もとの量と同じです。':'一部分を取るので、もとの量より小さくなります。'}</ContentParagraph><Equation><MathFraction n={a} d={b}/><span>÷ {d} × {c} ＝</span><FractionResult n={a*c} d={b*d}/></Equation></div>
   <button className="primary" onClick={()=>go(2)}>意味をたしかめよう →</button>
  </>:step===2?<>
   <h2>何をもとに考えるか、たしかめよう</h2>
   <fieldset className="fraction-quiz"><legend>① <MathFraction n={2} d={3}/> × <MathFraction n={1} d={2}/> は、どんな意味？</legend>{[['part','3分の2の量を2等分した1つ分'],['whole','1全体を2等分した1つ分'],['double','3分の2の量を2つ分']].map(([id,label])=><label key={id}><input type="radio" name="unit-two-meaning" checked={meaning===id} onChange={()=>{setMeaning(id);setChecked(false)}}/>{label}</label>)}</fieldset>
   <fieldset className="fraction-quiz"><legend>② <MathFraction n={2} d={3}/> × <MathFraction n={1} d={2}/> の答えは、もとの <MathFraction n={2} d={3}/> と比べて？</legend>{[['small','小さい'],['same','同じ'],['large','大きい']].map(([id,label])=><label key={id}><input type="radio" name="unit-two-size" checked={size===id} onChange={()=>{setSize(id);setChecked(false)}}/>{label}</label>)}</fieldset>
   <button className="primary" onClick={()=>setChecked(true)}>答え合わせ</button>
   <div aria-live="polite">{checked&&<div className="reading-takeaway"><ContentParagraph>① {meaning==='part'?'正解！ もとの量は3分の2です。':meaning?'「何の半分か」を考えよう。もとの量は1ではなく3分の2です。':'答えを選んでね。'}</ContentParagraph><ContentParagraph>② {size==='small'?'正解！ 半分を取るので小さくなります。':size?'もとの量の全部ではなく、半分だけを取ったらどうなるかな？':'答えを選んでね。'}</ContentParagraph></div>}</div>
   <details><summary>図と解説を見る</summary><PizzaArea values={[2,3,1,2]}/><Equation><MathFraction n={2} d={3}/><span>×</span><MathFraction n={1} d={2}/><span>＝</span><MathFraction n={2} d={6}/><span>＝</span><MathFraction n={1} d={3}/></Equation></details>
   <label htmlFor="unit-two-memo">「かけ算なのに小さくなる」のはなぜ？ 自分の言葉で書こう。</label><textarea id="unit-two-memo" value={memo} onChange={event=>setMemo(event.target.value)} placeholder="もとの量の、どれだけを取ったのかな？"/><p className="source-note">記述は振り返り用です。自動採点や保存はしません。</p>
   <button className="primary" onClick={()=>go(3)}>最後に、計算練習10問へ →</button>
  </>:null}
  <div hidden={step!==3}><FractionDrill active={step===3} questions={unitTwoDrill} hint="もとの量を何等分して、何こ分取るかを考えよう。"/></div>
 </section>;
}
