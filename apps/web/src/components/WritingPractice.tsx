'use client';
import ContentParagraph, {ContentLabel} from '@/components/ContentText';
import {useEffect,useRef,useState} from 'react';
import {FractionText} from './FractionVisuals';
export type WritingTopic=`g5-${string}`|'ratio'|'scaling'|'proportion'|'symmetry'|'circle'|'volume'|'estimation'|'inquiry'|'probability' | 'wordproblems';
type Task={id:string;title:string;prompt:string};
function WritingTask({task,unit,topic,gradeId,subjectId}:{task:Task;unit:number;topic:WritingTopic;gradeId:string;subjectId:string}){
 const [text,setText]=useState(''),[feedback,setFeedback]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const controller=useRef<AbortController|null>(null);
 useEffect(()=>()=>controller.current?.abort(),[]);
 async function submit(){
  if(!text.trim()||busy)return;
  const abort=new AbortController();controller.current=abort;
  const timer=setTimeout(()=>abort.abort(),70000);
  setBusy(true);setError('');setFeedback('');
  try{
   const response=await fetch('/api/writing-feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({grade_id:gradeId,...(subjectId==='science'?{subject_id:subjectId}:{}),topic,unit,task_id:task.id,text:text.trim()}),signal:abort.signal});
   const data=await response.json();
   if(!response.ok)throw new Error(typeof data.detail==='string'?data.detail:'添削を取得できませんでした。もう一度試してください。');
   if(data.mode!=='openai'||typeof data.feedback!=='string'||!data.feedback.trim())throw new Error('添削結果を確認できませんでした。');
   setFeedback(data.feedback);
  }catch(e){setError(abort.signal.aborted?'時間がかかっています。文章は残っています。もう一度試してください。':(e as Error).message);}
  finally{clearTimeout(timer);setBusy(false);}
 }
 return <section className="word-question"><h3><ContentLabel>{task.title}</ContentLabel></h3><ContentParagraph math>{task.prompt}</ContentParagraph><label htmlFor={`writing-${unit}-${task.id}`}>自分の言葉で説明しよう</label><textarea id={`writing-${unit}-${task.id}`} maxLength={2000} value={text} disabled={busy} onChange={e=>{setText(e.target.value);setFeedback('');setError('');}} placeholder={subjectId==='science'?'調べる条件、観察したこと、その理由を順に書いてみよう。':'図や式で確かめたことと、その理由を書いてみよう。'}/><ContentParagraph>{text.length} / 2000文字</ContentParagraph><button type="button" className="primary" disabled={busy||!text.trim()} onClick={()=>void submit()}>{busy?'先生が説明を読んでいます…':'説明を送ってAI添削を見る'}</button><div aria-live="polite">{error&&<ContentParagraph role="alert">{error}</ContentParagraph>}{feedback&&<div className="reading-takeaway"><h4>AI先生からの添削</h4><ContentParagraph style={{whiteSpace:'pre-wrap'}}>{feedback}</ContentParagraph><p>添削を参考に、説明を書き直して再送信できます。AIの指摘に疑問があれば教材とも比べてみよう。</p></div>}</div></section>;
}
export default function WritingPractice({tasks,unit,topic='ratio',gradeId='grade6',subjectId='math'}:{tasks:Task[];unit:number;topic?:WritingTopic;gradeId?:string;subjectId?:'math'|'science'}){
 return <section><h2>最後に、自分の言葉で説明しよう</h2><p>送信ボタンを押すと、書いた説明文をAIに送って添削します。選択問題とは別の振り返りで、点数はつけません。名前などの個人情報は書かないでね。</p>{tasks.map(task=><WritingTask key={task.id} task={task} unit={unit} topic={topic} gradeId={gradeId} subjectId={subjectId}/>)}<p className="source-note">説明と添削はチャット履歴や成績として保存せず、他の先生へ共有しません。Unitを離れると消えます。AI添削にはAPI利用料が発生します。</p></section>;
}
