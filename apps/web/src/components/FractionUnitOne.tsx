'use client';
import ContentParagraph, {ContentLabel} from '@/components/ContentText';

import {scrollToPageTop} from '../lib/scrollToPageTop';

import {useState} from 'react';
import PizzaFractions from './PizzaFractions';
import FractionDrill from './FractionDrill';
import MathFraction, {Equation,FractionResult} from './MathFraction';
import course from '../../../../content/courses/math-grade6/math-grade6-fractions/v1/course.json';

const presets=[
 {label:'6の3分の1',values:[6,1,1,3]},
 {label:'6の3分の2',values:[6,1,2,3]},
 {label:'3分の2を3倍',values:[2,3,3,1]},
];
const labels=['もとの量の分子','もとの量の分母','かける数の分子','かける数の分母'];

function ShareDiagram({values}:{values:number[]}){
 const [a,b,c,d]=values;
 const cells=Math.ceil(c/d)*d;
 return <figure className="fraction-share">
  <figcaption>もとの量を{d}等分して、その{c}こ分を取る</figcaption>
  <ContentParagraph>1マスの量は <FractionResult n={a} d={b*d}/>。上下のマスは同じ大きさです。</ContentParagraph>
  <div className="share-label">もとの量：<FractionResult n={a} d={b}/></div>
  <div className="share-grid" style={{gridTemplateColumns:`repeat(${d},minmax(0,1fr))`}} aria-hidden="true">{Array.from({length:d},(_,i)=><span className="share-cell original" key={i}/>)}</div>
  <div className="share-label">取った量：<FractionResult n={a*c} d={b*d}/>（色のついた{c}マス）</div>
  <div className="share-grid" style={{gridTemplateColumns:`repeat(${d},minmax(0,1fr))`}} aria-hidden="true">{Array.from({length:cells},(_,i)=><span key={i} className={'share-cell '+(i<c?'taken':'empty')}/>)}</div>
  <ContentParagraph className="share-caption">横1列でもとの量1つ分。{c>d?'1つ分をこえるので、次の列にもマスが続きます。':c===d?'全部のマスを取るので、もとの量と同じです。':'もとの量の一部分を取り出しています。'}</ContentParagraph>
 </figure>;
}

function NumberPicker({index,value,onChange}:{index:number;value:number;onChange:(value:number)=>void}){
 return <select aria-label={labels[index]} value={value} onChange={e=>onChange(Number(e.target.value))}>
  {Array.from({length:9},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}
 </select>;
}

export default function FractionUnitOne({onStage}:{onStage:(step:number)=>void}){
 const u=course.units[0];
 const [step,setStep]=useState(0);
 const [values,setValues]=useState(u.values);
 const [choice,setChoice]=useState('');
 const [size,setSize]=useState('');
 const [n,setN]=useState(''),[d,setD]=useState('');
 const [checked,setChecked]=useState(false);
 const [memo,setMemo]=useState('');
 const go=(next:number)=>{setStep(next);onStage(next);scrollToPageTop()};
 const [a,b,c,e]=values;
 const valid=/^\d+$/.test(n)&&/^\d+$/.test(d)&&Number(n)<=10000&&Number(d)>=1&&Number(d)<=10000;
 const calculationCorrect=valid&&Number(n)*u.answer[1]===Number(d)*u.answer[0];
 const score=Number(choice==='third')+Number(size==='smaller')+Number(calculationCorrect);
 const changeAnswer=()=>setChecked(false);
 return <section className="fraction-lesson fraction-unit-one">
  <p className="eyebrow">UNIT 1</p><h1><ContentLabel>{u.title}</ContentLabel></h1>
  <div className="goal-box">目標：<ContentLabel>{u.goal}</ContentLabel></div>
  <div className="steps">{['読んでみよう','さわってみよう','たしかめよう','計算練習10問'].map((label,i)=><button key={label} className={step===i?'current':''} aria-current={step===i?'step':undefined} onClick={()=>go(i)}>{i+1} {label}</button>)}</div>
  {step===0?<div className="fraction-reading">
   <PizzaFractions/>
   <h2>「3でわる」を、かけ算で表せるかな？</h2>
   <p>6 mのリボンを3人で同じ長さに分けます。1人分は、6 ÷ 3 = 2で、2 mです。</p>
   <ContentParagraph>「3等分した1つ分」を「<MathFraction n={1} d={3}/>倍」と表すと、同じことをかけ算でも書けます。</ContentParagraph>
   <div className="formula-panel"><span>同じ量を、2つの式で表そう</span><Equation><span>6 ÷ 3</span><span>＝</span><span>6 ×</span><MathFraction n={1} d={3}/><span>＝ 2</span></Equation><ContentParagraph>÷ 3 と × <MathFraction n={1} d={3}/> は、どちらも「3等分した1つ分」を求めます。</ContentParagraph></div>
   <ShareDiagram values={[6,1,1,3]}/>
   <h2>「3等分した2つ分」なら？</h2>
   <ContentParagraph><MathFraction n={2} d={3}/> の下の3（分母）は「3等分」、上の2（分子）は「その2つ分」を表します。6 mの <MathFraction n={2} d={3}/> は、1つ分の2 mを2つ取った4 mです。</ContentParagraph>
   <div className="formula-panel"><span>分母で等分して、分子の数だけ取る</span><Equation><span>6 ×</span><MathFraction n={2} d={3}/><span>＝ 6 ÷ 3 × 2 ＝ 4</span></Equation></div>
   <ShareDiagram values={[6,1,2,3]}/>
   <div className="reading-takeaway"><strong>かけ算でも、小さくなることがある！</strong><ContentParagraph><MathFraction n={2} d={3}/> は1より小さい数。6の <MathFraction n={2} d={3}/> 倍は4なので、もとの6より小さくなります。「×だから大きくなる」とは限りません。</ContentParagraph></div>
   <h2>もとの量が分数でも、同じように考えよう</h2>
   <ContentParagraph><MathFraction n={2} d={3}/> Lのジュースが3本あります。3倍は「同じ量を3つ分」なので、足し算でも確かめられます。</ContentParagraph>
   <div className="formula-panel"><Equation><MathFraction n={2} d={3}/><span>× 3 ＝</span><MathFraction n={2} d={3}/><span>＋</span><MathFraction n={2} d={3}/><span>＋</span><MathFraction n={2} d={3}/><span>＝</span><MathFraction n={6} d={3}/><span>＝ 2</span></Equation><ContentParagraph>整数3は <MathFraction n={3} d={1}/> とも書けます。次の画面では、整数も分母1の分数として入力します。</ContentParagraph></div>
   <p>Unit 1では「何等分して、何こ分取るか」を大切にします。分数どうしの計算のしくみは、Unit 2・3でさらに調べましょう。</p>
   <button className="primary" onClick={()=>go(1)}>式を動かしてみよう →</button>
  </div>:step===1?<>
   <h2>式の数字を選んで、答えを見よう</h2>
   <p>左辺（＝の左側）の4つの数字を選べます。上が分子、下が分母です。右辺（＝の右側）には、約分した答えが自動で出ます。</p>
   <div className="fraction-presets" aria-label="試してみる式">{presets.map(p=><button key={p.label} className="secondary" aria-pressed={p.values.every((v,i)=>v===values[i])} onClick={()=>setValues(p.values)}><ContentLabel links={false}>{p.label}</ContentLabel></button>)}</div>
   <div className="fraction-editor">
    <div className="editable-equation">
     <div className="editable-fraction">{[0,1].map(i=><NumberPicker key={i} index={i} value={values[i]} onChange={v=>setValues(old=>old.map((x,j)=>j===i?v:x))}/>)}</div>
     <span>×</span>
     <div className="editable-fraction">{[2,3].map(i=><NumberPicker key={i} index={i} value={values[i]} onChange={v=>setValues(old=>old.map((x,j)=>j===i?v:x))}/>)}</div>
     <span>＝</span><output aria-live="polite" aria-label="計算の答え"><FractionResult n={a*c} d={b*e}/></output>
    </div>
    <p>各数字は1〜9。整数にしたいときは、下の数を1にしよう。</p>
   </div>
   <div className="reading-takeaway"><strong>今の式の意味</strong><ContentParagraph><FractionResult n={a} d={b}/> を{e}等分して、その{c}こ分を取ります。</ContentParagraph><Equation><MathFraction n={a} d={b}/><span>÷ {e} × {c} ＝</span><FractionResult n={a*c} d={b*e}/></Equation><ContentParagraph>かける数が1{c<e?'より小さいので、答えはもとの量より小さく':c===e?'と同じなので、答えはもとの量と同じに':'より大きいので、答えはもとの量より大きく'}なります。</ContentParagraph></div>
   <ShareDiagram values={values}/>
   <details><summary>分子・分母を使った計算も見てみよう</summary><Equation><MathFraction n={`${a} × ${c}`} d={`${b} × ${e}`}/><span>＝</span><MathFraction n={a*c} d={b*e}/><span>＝</span><FractionResult n={a*c} d={b*e}/></Equation><p>分子どうし、分母どうしをかけて、最後に約分しています。なぜこの計算になるかはUnit 3で詳しく学びます。</p></details>
   <div className="button-row"><button className="secondary" onClick={()=>go(0)}>← 説明を読み直す</button><button className="primary" onClick={()=>go(2)}>自分でたしかめよう →</button></div>
  </>:step===2?<>
   <h2>意味と計算を、たしかめよう</h2>
   <fieldset className="fraction-quiz"><legend>① 9 ÷ 3と同じ答えになる式は？</legend>
    {[['third',<Equation key="third"><span>9 ×</span><MathFraction n={1} d={3}/></Equation>],['triple',<Equation key="triple"><span>9 × 3</span></Equation>],['subtract',<Equation key="subtract"><span>9 − 3</span></Equation>]].map(([id,label])=><label key={String(id)}><input type="radio" name="division-meaning" value={String(id)} checked={choice===id} onChange={()=>{setChoice(String(id));changeAnswer()}}/>{label}</label>)}
   </fieldset>
   <fieldset className="fraction-quiz"><legend>② 8 × <MathFraction n={1} d={2}/> の答えは、もとの8と比べて？</legend>{[['smaller','小さくなる'],['same','同じになる'],['larger','大きくなる']].map(([id,label])=><label key={id}><input type="radio" name="size-meaning" checked={size===id} onChange={()=>{setSize(id);changeAnswer()}}/>{label}</label>)}</fieldset>
   <fieldset className="fraction-quiz"><legend>③ ジュースの量を計算しよう</legend><ContentParagraph><MathFraction n={3} d={5}/> Lのジュースが2本。全部で何Lでしょう？</ContentParagraph>
    <Equation><MathFraction n={3} d={5}/><span>× 2 ＝</span><div className="editable-fraction answer-fraction"><input aria-label="答えの分子" type="number" min="0" max="10000" step="1" value={n} onChange={event=>{setN(event.target.value);changeAnswer()}}/><input aria-label="答えの分母" type="number" min="1" max="10000" step="1" value={d} onChange={event=>{setD(event.target.value);changeAnswer()}}/></div><span>L</span></Equation><p>上に分子、下に分母を整数で入力します。分子が分母より大きくてもOK。同じ値なら約分前でも正解です。</p>
   </fieldset>
   <button className="primary" onClick={()=>setChecked(true)}>答え合わせ</button>
   <div aria-live="polite">{checked&&<div className="reading-takeaway">
    <strong>{score===3?'3問とも正解！ 分けることと、かけることを結び付けられたね。':`3問中${score}問正解。ヒントを見て、もう一度考えてみよう。`}</strong>
    <ContentParagraph>① {choice==='third'?'正解！ 3等分した1つ分だから、3分の1倍です。':choice?'「3等分した1つ分」を表すかけ算を選ぼう。':'まだ選んでいません。式を1つ選ぼう。'}</ContentParagraph>
    <ContentParagraph>② {size==='smaller'?'正解！ 半分を取るので、もとの量より小さくなります。':size?'2等分した1つ分は、全部の量より大きいかな？':'まだ選んでいません。大きさを予想しよう。'}</ContentParagraph>
    <ContentParagraph>③ {!valid?'分子は0〜10000、分母は1〜10000の整数で入力してね。':calculationCorrect?<>正解！ <MathFraction n={3} d={5}/> が2つ分で <MathFraction n={6} d={5}/> Lです。</>:'5等分したものが3こずつ、2本分。5分の1が全部で何こあるかな？'}</ContentParagraph>
   </div>}</div>
   <details><summary>解き方を読む</summary><ContentParagraph>① 9 ÷ 3 ＝ 9 × <MathFraction n={1} d={3}/> ＝ 3。② 8の半分は4なので、小さくなります。</ContentParagraph><Equation><span>③</span><MathFraction n={3} d={5}/><span>＋</span><MathFraction n={3} d={5}/><span>＝</span><MathFraction n={6} d={5}/></Equation><p>分母の5は「1 Lを5等分した大きさ」。足してもその大きさは変わらず、個数が3＋3＝6になります。</p></details>
   <h3>自分の言葉で説明しよう</h3><label htmlFor="unit-one-reflection">「6 ÷ 3」と「6 × <MathFraction n={1} d={3}/>」が同じことを表すのはなぜ？</label><textarea id="unit-one-reflection" value={memo} onChange={event=>setMemo(event.target.value)} placeholder="「3等分」「1つ分」という言葉を使ってみよう。"/>
   <p className="source-note">この画面では選択問題と計算を答え合わせします。記述の自動採点や成績・履修状況の保存は行いません。</p>
   <div className="button-row"><button className="secondary" onClick={()=>go(1)}>← 式をもう一度動かす</button><button className="secondary" onClick={()=>{setChoice('');setSize('');setN('');setD('');setChecked(false)}}>3問をもう一度とく</button></div>
   <button className="primary" onClick={()=>go(3)}>最後に、計算練習10問へ →</button>
  </>:null}
  <div hidden={step!==3}><FractionDrill active={step===3}/></div>
 </section>;
}
