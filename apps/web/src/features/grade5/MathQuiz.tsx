'use client';
import ContentParagraph from '@/components/ContentText';

import {useState} from 'react';
import AnswerChoices from '@/components/AnswerChoices';
import CalculationSteps from '@/components/CalculationSteps';
import {FractionText} from '@/components/FractionVisuals';
import type {Grade5Question} from './mathContent';
export type Answers = Record<string,string>;
export const isCorrect=(q:Grade5Question,answers:Answers)=>answers[q.id]===q.answer&&(!q.expression||answers[q.id+'-expression']===q.expression);
export const isUnanswered=(q:Grade5Question,answers:Answers)=>!answers[q.id]||Boolean(q.expression&&!answers[q.id+'-expression']);
export function QuestionFields({questions,answers,checked,onAnswer}:{questions:Grade5Question[];answers:Answers;checked:boolean;onAnswer:(key:string,value:string)=>void}) {
 return <>{questions.map((q,i)=><fieldset className="fraction-quiz" key={q.id}><legend>{i+1}. <FractionText text={q.prompt}/></legend>{q.expression&&<><h3>式を選ぼう</h3><AnswerChoices answer={q.expression} options={q.expressionOptions} value={answers[q.id+'-expression']||''} name={q.id+'-expression'} onChange={v=>onAnswer(q.id+'-expression',v)}/><h3>答えを選ぼう</h3></>}<AnswerChoices answer={q.answer} options={q.options} value={answers[q.id]||''} name={q.id} onChange={v=>onAnswer(q.id,v)}/>{checked&&<div className="reading-takeaway"><strong>{isUnanswered(q,answers)?'未回答があります。':isCorrect(q,answers)?'正解！':'もう一度考えてみよう。'}</strong>{q.expression&&<ContentParagraph>正しい式：<FractionText text={q.expression}/></ContentParagraph>}<ContentParagraph>正しい答え：<FractionText text={q.answer}/></ContentParagraph><ContentParagraph math>{q.explanation}</ContentParagraph>{q.calculation&&<CalculationSteps text={q.calculation}/>}</div>}</fieldset>)}</>;
}
export default function MathQuiz({questions}:{questions:Grade5Question[]}) {
 const [answers,setAnswers]=useState<Answers>({}),[checked,setChecked]=useState(false);
 return <section><h2>練習問題 {questions.length}問</h2><p>条件と単位を確かめて、正しい答えを選ぼう。式の選択がある問題は、式と答えの両方で確かめます。</p><form onSubmit={e=>{e.preventDefault();setChecked(true)}}><QuestionFields questions={questions} answers={answers} checked={checked} onAnswer={(key,value)=>{setAnswers(a=>({...a,[key]:value}));setChecked(false)}}/><div className="button-row"><button className="primary" type="submit">答え合わせ</button><button className="secondary" type="button" onClick={()=>{setAnswers({});setChecked(false)}}>もう一度解く</button></div></form><div aria-live="polite">{checked&&<ContentParagraph className="reading-takeaway">{questions.length}問中 {questions.filter(q=>isCorrect(q,answers)).length}問正解。未回答：{questions.filter(q=>isUnanswered(q,answers)).length}問。解説と例題を比べてから、もう一度考えてみよう。</ContentParagraph>}</div></section>;
}
