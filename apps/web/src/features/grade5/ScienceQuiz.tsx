'use client';
import {useState} from 'react';
import ContentParagraph from '@/components/ContentText';
import type {ScienceQuestion, ScienceCourse} from './scienceContent';
export type ScienceAnswers=Record<string,number>;
export function ScienceQuestionFields({questions,answers,onAnswer,checked}:{questions:ScienceQuestion[];answers:ScienceAnswers;onAnswer:(id:string,value:number)=>void;checked:boolean}){
 return <>{questions.map((q,i)=><fieldset className="combustion-question" key={q.id}><legend>{i+1}. {q.prompt}</legend>{q.choices.map((choice,j)=><label key={choice}><input type="radio" name={q.id} checked={answers[q.id]===j} onChange={()=>onAnswer(q.id,j)}/>{choice}</label>)}{checked&&<div className="reading-takeaway"><strong>{answers[q.id]===undefined?'未回答':answers[q.id]===q.answer?'正解です':'もう一度考えてみよう'}</strong><p>正解：{q.choices[q.answer]}</p><ContentParagraph>{q.explanation}</ContentParagraph></div>}</fieldset>)}</>;
}
export function ScienceWriting({writing}:{writing:ScienceCourse['writing']}){
 const [text,setText]=useState(''),[example,setExample]=useState(false);
 return <section className="combustion-writing"><h3>最初の問いに、自分の言葉で答えよう</h3><label htmlFor="g5s-writing">{writing.prompt}</label><textarea id="g5s-writing" rows={5} maxLength={2000} value={text} onChange={e=>setText(e.target.value)}/><p>この記述は自動採点しません。AIへの送信・保存も行いません。説明例と比べて確かめよう。</p><button type="button" className="secondary" onClick={()=>setExample(!example)}>{example?'説明例を閉じる':'説明例と見直すポイントを見る'}</button>{example&&<div className="reading-takeaway"><p>{writing.example}</p><ul>{writing.checks.map(check=><li key={check}>{check}</li>)}</ul></div>}</section>;
}
export default function ScienceQuiz({questions,writing}:{questions:ScienceQuestion[];writing?:ScienceCourse['writing']}){
 const [answers,setAnswers]=useState<ScienceAnswers>({}),[checked,setChecked]=useState(false);
 return <><h2>練習問題</h2><p>条件や観察した結果を思い出して、答えと理由を確かめよう。</p><ScienceQuestionFields questions={questions} answers={answers} checked={checked} onAnswer={(id,value)=>{setAnswers(a=>({...a,[id]:value}));setChecked(false)}}/><div className="button-row"><button type="button" className="primary" onClick={()=>setChecked(true)}>答え合わせ</button><button type="button" className="secondary" onClick={()=>{setAnswers({});setChecked(false)}}>もう一度解く</button></div>{checked&&<p role="status">{questions.length}問中 {questions.filter(q=>answers[q.id]===q.answer).length}問正解 ／ 未回答 {questions.filter(q=>answers[q.id]===undefined).length}問</p>}{writing&&<ScienceWriting writing={writing}/>}</>;
}
