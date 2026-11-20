'use client';
import ContentParagraph from '@/components/ContentText';


import AnswerChoices from './AnswerChoices';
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
   <div className="drill-summary"><strong>10問中 {correct}問正解</strong><ContentParagraph>{correct===10?'全部正解！ 分数の計算を確かめられたね。':'正解と自分の答えを見比べて、もう一度といてみよう。'}</ContentParagraph><ContentParagraph>未回答：{grades.filter(g=>g==='blank').length}問 ／ 入力を確認：{grades.filter(g=>g==='invalid').length}問</ContentParagraph></div>
   <ol className="drill-list">{questions.map((q,i)=><li key={i} className="drill-result">
    <div className="drill-row-heading"><strong>問{i+1}</strong><span className={'drill-status '+grades[i]}>{statusLabels[grades[i]]}</span></div>
    <Equation><Problem question={q}/><span>＝</span><FractionResult n={q.answer[0]} d={q.answer[1]}/></Equation>
    <div className="drill-answer-review"><span>あなたの答え：</span>{grades[i]==='blank'?<span>未回答（空欄があります）</span>:grades[i]==='invalid'?<span>分子「{answers[i].n}」／分母「{answers[i].d}」：範囲内の整数を入力してね。</span>:<MathFraction n={answers[i].n} d={answers[i].d}/>}</div>
    <ContentParagraph>正解：<FractionResult n={q.answer[0]} d={q.answer[1]}/></ContentParagraph>
    {reductionHint&&grades[i]==='correct'&&reduced(Number(answers[i].n),Number(answers[i].d))[1]!==Number(answers[i].d)&&<ContentParagraph>値は正解です。さらに約分すると <FractionResult n={Number(answers[i].n)} d={Number(answers[i].d)}/> になります。</ContentParagraph>}
   </li>)}</ol>
   <div className="button-row"><button className="primary" onClick={()=>setResults(false)}>答えを直してもう一度</button><button className="secondary" onClick={()=>{setAnswers(freshAnswers(questions));setResults(false)}}>空欄にして10問やり直す</button></div>
  </>:<>
   <p>4つの答えから、正しいものを1つ選ぼう。</p>
   <ContentParagraph>{hint}</ContentParagraph>
   <form noValidate onSubmit={event=>{event.preventDefault();setResults(true)}}>
    <ol className="drill-list">{questions.map((q,i)=><li key={i}>
     <strong>問{i+1}</strong><Equation><Problem question={q}/><span>＝</span><span>？</span></Equation><AnswerChoices answer={q.answer[1]===1?String(q.answer[0]):q.answer.join('/')} seed={i} name={`drill-${i}`} value={answers[i].n?(answers[i].d==='1'?answers[i].n:`${answers[i].n}/${answers[i].d}`):''} onChange={v=>{const [n,d='1']=v.split('/');setAnswers(old=>old.map((a,j)=>j===i?{n,d}:a));}}/>
    </li>)}</ol>
    <p>未回答があっても答え合わせできます。空欄は「未回答」と表示します。</p>
    <button className="primary" type="submit">10問の答え合わせ →</button>
   </form>
  </>}
  <p className="source-note">この練習の答えと結果は、単元を離れるか再読み込みすると消えます。履修完了・成績の保存や、AI先生への自動送信は行いません。</p>
 </div>;
}
