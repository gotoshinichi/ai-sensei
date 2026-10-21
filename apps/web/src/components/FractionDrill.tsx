'use client';

import {useEffect,useRef,useState} from 'react';
import MathFraction,{Equation,FractionResult,reduced} from './MathFraction';
import {fractionDrill,gradeDrill,type DrillAnswer,type DrillQuestion} from '@/lib/fractionDrill';

const freshAnswers=(questions:DrillQuestion[]):DrillAnswer[]=>questions.map(()=>({n:'',d:'1'}));
const statusLabels={correct:'○ 正解',incorrect:'× もう一度',blank:'未回答',invalid:'入力を確認'};
function Problem({question}:{question:DrillQuestion}){
 return <><FractionResult n={question.left[0]} d={question.left[1]}/><span>{question.op}</span><FractionResult n={question.right[0]} d={question.right[1]}/></>;
}
export default function FractionDrill({active,questions=fractionDrill,reductionHint=false,hint='最後の2問は、ピザのように「何切れ分あるか」を考えてみよう。'}:{active:boolean;questions?:DrillQuestion[];hint?:string;reductionHint?:boolean}){
 const [answers,setAnswers]=useState(()=>freshAnswers(questions));
 const [results,setResults]=useState(false);
 const title=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{if(active){title.current?.focus({preventScroll:true});title.current?.scrollIntoView({block:'start'});}},[active,results]);
 const grades=answers.map((a,i)=>gradeDrill(a,questions[i]));
 const correct=grades.filter(g=>g==='correct').length;
 const setAnswer=(i:number,field:keyof DrillAnswer,value:string)=>setAnswers(old=>old.map((a,j)=>i===j?{...a,[field]:value}:a));
 return <div className="fraction-drill">
  <h2 tabIndex={-1} ref={title}>{results?'計算練習の結果':'計算練習・10問'}</h2>
  {results?<>
   <div className="drill-summary"><strong>10問中 {correct}問正解</strong><p>{correct===10?'全部正解！ 分数の計算を確かめられたね。':'正解と自分の答えを見比べて、もう一度といてみよう。'}</p><p>未回答：{grades.filter(g=>g==='blank').length}問 ／ 入力を確認：{grades.filter(g=>g==='invalid').length}問</p></div>
   <ol className="drill-list">{questions.map((q,i)=><li key={i} className="drill-result">
    <div className="drill-row-heading"><strong>問{i+1}</strong><span className={'drill-status '+grades[i]}>{statusLabels[grades[i]]}</span></div>
    <Equation><Problem question={q}/><span>＝</span><FractionResult n={q.answer[0]} d={q.answer[1]}/></Equation>
    <div className="drill-answer-review"><span>あなたの答え：</span>{grades[i]==='blank'?<span>未回答（空欄があります）</span>:grades[i]==='invalid'?<span>分子「{answers[i].n}」／分母「{answers[i].d}」：範囲内の整数を入力してね。</span>:<MathFraction n={answers[i].n} d={answers[i].d}/>}</div>
    <p>正解：<FractionResult n={q.answer[0]} d={q.answer[1]}/></p>
    {reductionHint&&grades[i]==='correct'&&reduced(Number(answers[i].n),Number(answers[i].d))[1]!==Number(answers[i].d)&&<p>値は正解です。さらに約分すると <FractionResult n={Number(answers[i].n)} d={Number(answers[i].d)}/> になります。</p>}
   </li>)}</ol>
   <div className="button-row"><button className="primary" onClick={()=>setResults(false)}>答えを直してもう一度</button><button className="secondary" onClick={()=>{setAnswers(freshAnswers(questions));setResults(false)}}>空欄にして10問やり直す</button></div>
  </>:<>
   <p>上に分子、下に分母を入力しよう。整数の答えは、下を1のままにします。同じ値なら、約分前でも正解です。</p>
   <p>分子は0〜10000、分母は1〜10000の整数。{hint}</p>
   <form noValidate onSubmit={event=>{event.preventDefault();setResults(true)}}>
    <ol className="drill-list">{questions.map((q,i)=><li key={i}>
     <strong>問{i+1}</strong><Equation><Problem question={q}/><span>＝</span><div className="editable-fraction answer-fraction">
      <input type="number" min="0" max="10000" step="1" aria-label={`問${i+1} 答えの分子`} value={answers[i].n} onChange={event=>setAnswer(i,'n',event.target.value)}/>
      <input type="number" min="1" max="10000" step="1" aria-label={`問${i+1} 答えの分母`} value={answers[i].d} onChange={event=>setAnswer(i,'d',event.target.value)}/>
     </div></Equation>
    </li>)}</ol>
    <p>未回答があっても答え合わせできます。空欄は「未回答」と表示します。</p>
    <button className="primary" type="submit">10問の答え合わせ →</button>
   </form>
  </>}
  <p className="source-note">この練習の答えと結果は、単元を離れるか再読み込みすると消えます。履修完了・成績の保存や、AI先生への自動送信は行いません。</p>
 </div>;
}
