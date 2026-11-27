'use client';
import {useState} from 'react';
import CourseNavigation from '@/components/CourseNavigation';
import {scrollToPageTop} from '@/lib/scrollToPageTop';
import bankA from '../../../../../content/reviews/science-grade5.json';
import {ScienceQuestionFields,type ScienceAnswers} from './ScienceQuiz';
import bankB from '../../../../../content/reviews/science-grade5-B.json';
import bankC from '../../../../../content/reviews/science-grade5-C.json';
import './science.css';
export const scienceReviewBanks={A:bankA,B:bankB,C:bankC};
type ReviewQuestion=typeof bankA.questions[number];
export default function ScienceReview({domain}:{domain:keyof typeof scienceReviewBanks}){
 const bank=scienceReviewBanks[domain];
 const [category,setCategory]=useState('all'),[index,setIndex]=useState(-1),[answers,setAnswers]=useState<ScienceAnswers>({}),[checked,setChecked]=useState(false),[retry,setRetry]=useState<ReviewQuestion[]|null>(null);
 const categories=[...new Set(bank.questions.map(q=>q.category))];
 const buckets=categories.filter(c=>category==='all'||c===category).map(c=>bank.questions.filter(q=>q.category===c));
 const mixed=Array.from({length:Math.max(...buckets.map(b=>b.length))},(_,i)=>buckets.flatMap(b=>b[i]?[b[i]]:[])).flat();
 const sets=Array.from({length:Math.ceil(mixed.length/10)},(_,i)=>mixed.slice(i*10,i*10+10));
 const questions=retry??sets[index]??[],wrong=questions.filter(q=>answers[q.id]!==q.answer);
 const go=(next:number)=>{setIndex(next);setRetry(null);setChecked(false);scrollToPageTop()};
 const clear=(qs:ReviewQuestion[])=>{setAnswers(old=>{const next={...old};qs.forEach(q=>delete next[q.id]);return next});setChecked(false)};
 return <div className="course-layout"><CourseNavigation grade={5} subject="理科" title={`${bank.domain}のまとめ`} selected={index+1} onSelect={i=>go(i-1)} items={[{label:'Introduction',title:'練習の進め方'},...sets.map((s,i)=>({label:`セット${i+1}`,title:`${s.length}問`}))]}/><main className="curriculum-page fraction-lesson g5s-course"><h1>{bank.domain} まとめの練習問題</h1><p>全{bank.questions.length}問。条件の比較・観察の読み取り・理由をまとめて確かめよう。</p><label className="review-filter">練習する単元<select value={category} onChange={e=>{setCategory(e.target.value);go(-1)}}><option value="all">{categories.length}単元をまぜて練習</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
 {index<0?<><h2>10問ずつ取り組もう</h2><div className="unit-grid">{sets.map((s,i)=><button type="button" className="unit-card" key={i} onClick={()=>go(i)}><span className="unit-number">セット{i+1}</span><h3>{s.length}問</h3><p>{[...new Set(s.map(q=>q.category))].join('・')}</p><strong>練習を始める →</strong></button>)}</div></>:<section className="lesson-card"><h2>{retry?'間違い・未回答の解き直し':`セット${index+1}`}（{questions.length}問）</h2><ScienceQuestionFields questions={questions} answers={answers} checked={checked} onAnswer={(id,value)=>{setAnswers(a=>({...a,[id]:value}));setChecked(false)}}/><button type="button" className="primary" onClick={()=>setChecked(true)}>答え合わせ</button>{checked&&<div className="reading-takeaway" role="status"><p>{questions.length}問中 {questions.length-wrong.length}問正解 ／ 未回答 {questions.filter(q=>answers[q.id]===undefined).length}問</p><ul>{categories.filter(c=>questions.some(q=>q.category===c)).map(c=><li key={c}>{c}：{questions.filter(q=>q.category===c&&answers[q.id]===q.answer).length}／{questions.filter(q=>q.category===c).length}問正解</li>)}</ul>{wrong.length>0&&<button type="button" className="secondary" onClick={()=>{setRetry(wrong);clear(wrong);scrollToPageTop()}}>間違い・未回答の{wrong.length}問を解き直す</button>}</div>}<div className="button-row"><button type="button" className="secondary" onClick={()=>clear(questions)}>この問題を最初から解く</button>{retry&&<button type="button" className="secondary" onClick={()=>{setRetry(null);setChecked(false)}}>セット全体に戻る</button>}<button type="button" className="secondary" onClick={()=>go(index-1)}>{index===0?'練習の案内へ':'← 前のセット'}</button>{index<sets.length-1&&<button type="button" className="primary" onClick={()=>go(index+1)}>次のセットへ →</button>}</div><h3>単元に戻って復習する</h3><ul>{[...new Map(questions.map(q=>[q.unitId,q])).values()].map(q=><li key={q.unitId}><a href={`#science/course/${q.slug}/unit/${q.unit}`}>{q.category} · Unit {q.unit}</a></li>)}</ul></section>}
 <p className="source-note">回答はセットを移動しても保持します。この練習を離れると消えます。成績は保存せず、問題・答案をAIへ送信しません。</p></main></div>;
}
