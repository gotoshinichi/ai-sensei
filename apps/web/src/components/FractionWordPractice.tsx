'use client';
import ContentParagraph, {ContentLabel} from '@/components/ContentText';

import AnswerChoices from './AnswerChoices';
import {useEffect,useRef,useState} from 'react';
import {wordQuestions,gradeWordStep} from '@/lib/fractionsV2';
import MathFraction,{FractionResult} from './MathFraction';
import {ChallengePicture,FractionText} from './FractionVisuals';

const fresh=()=>wordQuestions.map(q=>q.steps.map(()=>({n:'',d:'1',op:''})));
export default function FractionWordPractice({active}:{active:boolean}){
 const [answers,setAnswers]=useState(fresh),[result,setResult]=useState(false),[memo,setMemo]=useState('');
 const heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{if(active){heading.current?.focus({preventScroll:true});heading.current?.scrollIntoView({block:'start'});}},[active,result]);
 const statuses=wordQuestions.map((q,i)=>q.steps.map((s,j)=>gradeWordStep(answers[i][j],s).status));
 const correct=(i:number,j:number)=>gradeWordStep(answers[i][j],wordQuestions[i].steps[j]).correct;
 const score=wordQuestions.filter((q,i)=>q.steps.every((_,j)=>correct(i,j))).length;
 const update=(i:number,j:number,field:'n'|'d'|'op',value:string)=>setAnswers(old=>old.map((row,r)=>r!==i?row:row.map((a,k)=>j===k?{...a,[field]:value}:a)));
 return <div className="fraction-drill word-practice"><h2 ref={heading} tabIndex={-1}>{result?'文章題の結果':'最後のチャレンジと文章題6問'}</h2>
  {result?<div className="drill-summary"><strong>6問中 {score}問正解</strong><p>各問のすべての式と数値が合えば正解です。説明文の自動採点はしません。</p></div>:<><p>式の□に「×」か「÷」を選び、4択から答えを選ぼう。最初の問題は、Introductionで見たチャレンジです。</p><ChallengePicture/></>}
  <form noValidate onSubmit={e=>{e.preventDefault();setResult(true)}}>
   {wordQuestions.map((q,i)=><section className="word-question" key={q.title}>
    <h3>問{i+1}　<ContentLabel>{q.title}</ContentLabel> {result&&<span className="drill-status">{q.steps.every((_,j)=>correct(i,j))?'○ 正解':'要確認'}</span>}</h3>
    <ContentParagraph math>{q.text}</ContentParagraph>
    {q.steps.map((s,j)=><div className="word-step" key={s.label}>
     <strong><ContentLabel>{s.label}</ContentLabel>（<ContentLabel>{s.unit}</ContentLabel>）</strong>
     {result?<><ContentParagraph>あなたの式：<FractionText text={s.expression.replace('□',answers[i][j].op||'未選択')}/></ContentParagraph><ContentParagraph>あなたの答え：{statuses[i][j]==='blank'?'未回答':statuses[i][j]==='invalid'?`分子「${answers[i][j].n}」・分母「${answers[i][j].d}」：範囲内の整数で入力してください。`:<><MathFraction n={answers[i][j].n} d={answers[i][j].d}/> {s.unit}</>}</ContentParagraph>
      <ContentParagraph>{correct(i,j)?'○ 式も答えも正解':`式：${answers[i][j].op===s.operation?'○':'未選択または要確認'} ／ 答え：${statuses[i][j]==='correct'?'○':statuses[i][j]==='blank'?'未回答':statuses[i][j]==='invalid'?'入力を確認':'×'}`}</ContentParagraph><ContentParagraph>正解：<FractionText text={s.expression.replace('□',s.operation)}/> ＝ <FractionResult n={s.answer[0]} d={s.answer[1]}/> {s.unit}</ContentParagraph></>:<>
      <div className="word-expression"><FractionText text={s.expression.split('□')[0]}/><select aria-label={`問${i+1} ${s.label}の演算`} value={answers[i][j].op} onChange={e=>update(i,j,'op',e.target.value)}><option value="">□</option><option value="×">×</option><option value="÷">÷</option></select><FractionText text={s.expression.split('□')[1]}/><span>＝</span><span>？</span><span>{s.unit}</span></div><AnswerChoices answer={s.answer[1]===1?String(s.answer[0]):s.answer.join('/')} seed={i+j} name={`word-${i}-${j}`} value={answers[i][j].n?(answers[i][j].d==='1'?answers[i][j].n:`${answers[i][j].n}/${answers[i][j].d}`):''} onChange={v=>{const [n,d='1']=v.split('/');setAnswers(old=>old.map((row,r)=>r!==i?row:row.map((a,k)=>k===j?{...a,n,d}:a)));}}/>
     </>}
    </div>)}
    {result?<div className="reading-takeaway"><strong>解説・確かめ方</strong><ContentParagraph math>{q.solution}</ContentParagraph></div>:<details><summary>考え方のヒント</summary><ContentParagraph>{q.hint}</ContentParagraph></details>}
   </section>)}
   {!result&&<><label htmlFor="challenge-explanation">最初の問題で、なぜその式を選んだか、どう確かめたかを書こう。</label><textarea id="challenge-explanation" value={memo} onChange={e=>setMemo(e.target.value)} placeholder="配る量を先に求めてから…"/><p>4つの選択肢から選びます。未回答でも答え合わせできます。</p><button className="primary" type="submit">文章題の答え合わせ →</button></>}
  </form>
  {result&&<><details><summary>自分の説明を読み返す（自動採点なし）</summary><ContentParagraph className="learner-memo">{memo||'まだ書いていません。'}</ContentParagraph></details><div className="button-row"><button className="primary" onClick={()=>setResult(false)}>答えを直す</button><button className="secondary" onClick={()=>{setAnswers(fresh());setMemo('');setResult(false)}}>空欄からやり直す</button></div></>}
  <p className="source-note">答案・結果・メモはこのUnit内だけで保持し、単元を離れると消えます。履修保存・AI先生への自動送信は行いません。</p>
 </div>;
}
