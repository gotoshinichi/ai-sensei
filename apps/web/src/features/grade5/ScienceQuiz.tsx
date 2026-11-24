'use client';
import {useState} from 'react';
import ContentParagraph from '@/components/ContentText';
import WritingPractice from '@/components/WritingPractice';
import type {ScienceQuestion, ScienceUnit} from './scienceContent';
export type ScienceAnswers=Record<string,number>;
export function ScienceQuestionFields({questions,answers,onAnswer,checked}:{questions:ScienceQuestion[];answers:ScienceAnswers;onAnswer:(id:string,value:number)=>void;checked:boolean}){
 return <>{questions.map((q,i)=><fieldset className="combustion-question" key={q.id}><legend>{i+1}. {q.prompt}</legend>{q.choices.map((choice,j)=><label key={choice}><input type="radio" name={q.id} checked={answers[q.id]===j} onChange={()=>onAnswer(q.id,j)}/>{choice}</label>)}{checked&&<div className="reading-takeaway"><strong>{answers[q.id]===undefined?'未回答':answers[q.id]===q.answer?'正解です':'もう一度考えてみよう'}</strong><p>正解：{q.choices[q.answer]}</p><ContentParagraph>{q.explanation}</ContentParagraph></div>}</fieldset>)}</>;
}
export default function ScienceQuiz({questions,tasks,topic,unit}:{questions:ScienceQuestion[];tasks:ScienceUnit['writingTasks'];topic:`g5-${string}`;unit:number}){
 const [answers,setAnswers]=useState<ScienceAnswers>({}),[checked,setChecked]=useState(false);
 return <><h2>練習問題</h2><p>条件や観察した結果を思い出して、答えと理由を確かめよう。</p><ScienceQuestionFields questions={questions} answers={answers} checked={checked} onAnswer={(id,value)=>{setAnswers(a=>({...a,[id]:value}));setChecked(false)}}/><div className="button-row"><button type="button" className="primary" onClick={()=>setChecked(true)}>答え合わせ</button><button type="button" className="secondary" onClick={()=>{setAnswers({});setChecked(false)}}>もう一度解く</button></div>{checked&&<p role="status">{questions.length}問中 {questions.filter(q=>answers[q.id]===q.answer).length}問正解 ／ 未回答 {questions.filter(q=>answers[q.id]===undefined).length}問</p>}{tasks.length>0&&<WritingPractice tasks={tasks} topic={topic} unit={unit} gradeId="grade5" subjectId="science"/>}</>;
}
