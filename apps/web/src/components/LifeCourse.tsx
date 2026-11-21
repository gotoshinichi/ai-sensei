'use client';
import ContentParagraph, {ContentLabel} from '@/components/ContentText';

import {useEffect,useState} from 'react';
import plants from '../../../../content/courses/science-grade6/science-grade6-plants/v1/course.json';
import body from '../../../../content/courses/science-grade6/science-grade6-body/v1/course.json';
import ecosystem from '../../../../content/courses/science-grade6/science-grade6-ecosystem/v1/course.json';
import earth from '../../../../content/courses/science-grade6/science-grade6-earth/v1/course.json';
import moon from '../../../../content/courses/science-grade6/science-grade6-moon/v1/course.json';
import EarthSpaceDeepDive from './EarthSpaceDeepDive';
import EarthSpaceScene,{EarthGlyph,earthSpaceUnits} from './EarthSpaceIllustrations';
import nature from '../../../../content/courses/science-grade6/science-grade6-nature/v1/course.json';
import CourseNavigation from './CourseNavigation';
import TeacherChat from './TeacherChat';
import LifeScene,{LifeGlyph} from './LifeIllustrations';
import {scrollToPageTop} from '../lib/scrollToPageTop';

export const lifeCourses={plants,body,ecosystem,nature};
export type LifeTopic=keyof typeof lifeCourses;
export const earthSpaceCourses={earth,moon};
const inquiryCourses={...lifeCourses,...earthSpaceCourses};
export type InquiryTopic=keyof typeof inquiryCourses;
type Unit=typeof plants.units[number];

function Activity({unit}:{unit:Unit}){
 const [choice,setChoice]=useState(0),[revealed,setRevealed]=useState(false),[progress,setProgress]=useState(0),[playing,setPlaying]=useState(false);
 useEffect(()=>{if(!playing)return;const timer=window.setInterval(()=>setProgress(p=>Math.min(100,p+2)),80);return()=>window.clearInterval(timer)},[playing]);
 useEffect(()=>{if(progress===100)setPlaying(false)},[progress]);
 const direct=['decomposers','benefits','water-use','human-impact','action-plan'].includes(unit.id)||earthSpaceUnits.includes(unit.id);
 const staticObservation=['strata','fossils','moon-evidence'].includes(unit.id);
 const water=unit.id==='water-path', flow=unit.id==='digestion'||unit.id==='circulation', animated=(water||flow||direct)&&!staticObservation;
 const playLabel=water?'水の動きを再生':flow?'全体の流れを再生':'結果を観察';
 const Scene=earthSpaceUnits.includes(unit.id)?EarthSpaceScene:LifeScene;
 const progressLabel=water?'水の移動の進み具合':unit.id==='moon-light'?'光・天体の動きの進み具合':unit.id==='moon-shapes'?'選んだ月の位置まで':unit.id==='deposition'?'堆積の進み具合':unit.id==='land-change'?'大地の変化の進み具合':'流れの進み具合';
 return <figure className="combustion-visual life-activity"><figcaption>確かめてみよう</figcaption><ContentParagraph>{unit.activity.task}</ContentParagraph>
  <div className="button-row">{unit.activity.options.map((o,i)=><button type="button" key={o.label} className={choice===i?'primary':'secondary'} aria-pressed={choice===i} onClick={()=>{setChoice(i);if(direct){setRevealed(true);const reduced=staticObservation||window.matchMedia('(prefers-reduced-motion: reduce)').matches;setProgress(reduced?100:0);setPlaying(!reduced)}else if(!flow){setRevealed(false);setPlaying(false);setProgress(0)}}}><ContentLabel links={false}>{o.label}</ContentLabel></button>)}</div>
  <Scene kind={unit.id} choice={choice} revealed={revealed} progress={staticObservation?100:progress} description={unit.activity.options[choice].label+'。'+(revealed?unit.activity.options[choice].result:'観察前の条件を示す模式図です。')}/>
  <div className="button-row">{!direct&&<button type="button" className="primary" onClick={()=>{setRevealed(true);if(animated){setProgress(0);setPlaying(true)}}}>{playLabel}</button>}{animated&&<button type="button" className="secondary" disabled={!playing} onClick={()=>setPlaying(false)}>一時停止</button>}<button type="button" className="secondary" onClick={()=>{setChoice(0);setRevealed(false);setPlaying(false);setProgress(0)}}>最初にもどす</button></div>
  {animated&&<label className="combustion-time">{progressLabel}：{progress}%<input type="range" aria-label={progressLabel} min="0" max="100" value={progress} onChange={e=>{setProgress(Number(e.target.value));setRevealed(true);setPlaying(false)}}/></label>}
  <ContentParagraph role="status" className="reading-takeaway">{revealed?unit.activity.options[choice].result:staticObservation?'図を見て予想し、上のボタンで観察する資料を選びましょう。':direct?'図を見て予想し、上のボタンを押すと動きが始まります。':'まず図の条件を見て予想し、「'+playLabel+'」を押しましょう。'}</ContentParagraph>
  <ContentParagraph className="source-note">{unit.activity.note}</ContentParagraph>
 </figure>;
}

function Reference({unit}:{unit:Unit}){if(earthSpaceUnits.includes(unit.id))return <EarthSpaceDeepDive unit={unit}/>;const Glyph=earthSpaceUnits.includes(unit.id)?EarthGlyph:LifeGlyph;return <div className="science-reference-page life-reference"><h2>より深く学ぼう</h2><p>小さなつくりや、見えないつながりまで考えてみましょう。</p><h3><ContentLabel>{unit.furtherReading.title}</ContentLabel></h3>
 {unit.furtherReading.sections.map((s,i)=><section key={s.title}><h4><ContentLabel>{s.title}</ContentLabel></h4><div className="life-reference-detail"><svg viewBox="0 0 100 100" role="img" aria-label={s.title+'の模式図'}><Glyph kind={unit.id==='digestion'&&i===1?'liver':unit.referenceNodes[i+1].icon}/></svg><ContentParagraph>{s.text}</ContentParagraph></div></section>)}
 <figure className="combustion-visual"><figcaption>図でつなげて説明しよう</figcaption><ol className="life-reference-flow">{unit.referenceNodes.map((node,i)=><li key={node.label}><svg viewBox="0 0 100 100" role="img" aria-label={node.label}><Glyph kind={node.icon} waterPath={unit.id==='water-path'}/></svg><div><strong>{i+1}. <ContentLabel>{node.label}</ContentLabel></strong><ContentParagraph>{node.detail}</ContentParagraph></div>{i<2&&<span aria-hidden="true">↓</span>}</li>)}</ol><p className="source-note">つくりや関係を表す模式図です。大きさや数は実物と同じではありません。</p></figure><ContentParagraph className="reading-takeaway">{unit.furtherReading.reflection}</ContentParagraph></div>}

function Practice({unit,last,question}:{unit:Unit;last:boolean;question:string}){
 const [answers,setAnswers]=useState<Record<string,number>>({}),[checked,setChecked]=useState(false),[writing,setWriting]=useState(''),[show,setShow]=useState(false);
 return <><h2>練習問題</h2>{unit.questions.map(q=><fieldset className="combustion-question" key={q.id}><legend><ContentLabel>{q.prompt}</ContentLabel></legend>{q.choices.map((v,i)=><label key={v}><input type="radio" name={q.id} checked={answers[q.id]===i} onChange={()=>{setAnswers(a=>({...a,[q.id]:i}));setChecked(false)}}/>{v}</label>)}{checked&&<div className="reading-takeaway" role="status"><strong>{answers[q.id]===undefined?'未回答です':answers[q.id]===q.answer?'正解です':'もう一度考えてみよう'}</strong><ContentParagraph>正しい答え：{q.choices[q.answer]}</ContentParagraph><ContentParagraph>{q.explanation}</ContentParagraph></div>}</fieldset>)}<div className="button-row"><button type="button" className="primary" onClick={()=>setChecked(true)}>答え合わせ</button><button type="button" className="secondary" onClick={()=>{setAnswers({});setChecked(false)}}>もう一度解く</button></div>
 {last&&<section className="combustion-writing"><h3>最初の問いに、根拠を添えて答えよう</h3><ContentParagraph>{question}</ContentParagraph><label>自分の説明<textarea rows={5} maxLength={2000} value={writing} onChange={e=>setWriting(e.target.value)} placeholder="図の観察では…。だから、…と考えます。"/></label><button type="button" className="secondary" aria-expanded={show} onClick={()=>setShow(!show)}>見直すポイント</button>{show&&<ul><li>調べたものや場所の名前を具体的に書けましたか。</li><li>図や観察のどの事実を根拠にしたか書けましたか。</li><li>観察したことと、自分の考えを区別しましたか。</li></ul>}<p className="source-note">記述は自動採点・自動送信しません。画面を離れると消えます。</p></section>}</>;
}

export default function LifeCourse({topic,onBack,onSubjects}:{topic:InquiryTopic;onBack:()=>void;onSubjects:()=>void}){
 const course=inquiryCourses[topic];const [unit,setUnit]=useState(0),[step,setStep]=useState(0),[chat,setChat]=useState(false);const current=course.units[unit-1];
 const go=(n:number)=>{setUnit(n);setStep(0);scrollToPageTop()};const change=(n:number)=>{setStep(n);scrollToPageTop()};
 return <div className="science-theme"><div className="curriculum-return"><button type="button" className="secondary" onClick={onSubjects}>← 科目を選ぶ</button><button type="button" className="secondary" onClick={onBack}>← 理科の単元一覧</button></div><div className="course-layout"><CourseNavigation subject="理科" title={course.title} selected={unit} onSelect={go} items={[{label:'Introduction',title:'この単元で学ぶこと'},...course.units.map((u,i)=>({label:`Unit ${i+1}`,title:u.title}))]}/><main className="curriculum-page fraction-lesson combustion-course life-course"><ContentParagraph className="eyebrow">小学6年生 · 理科 ／ {course.domain}</ContentParagraph><h1>{current?.title||course.title}</h1><div className="goal-box"><div><small>{unit?`Unit ${unit} の目標`:'この単元の目標'}</small><ContentParagraph>{current?.goal||course.goal}</ContentParagraph></div></div>
 {unit===0?<><section className="lesson-card"><p className="eyebrow">INTRODUCTION</p><h2><ContentLabel>{course.introduction.question}</ContentLabel></h2><ContentParagraph>{course.introduction.text}</ContentParagraph><div className="life-intro-art"><svg viewBox="0 0 100 100" role="img" aria-label={course.title+'のイメージ'}>{topic==='earth'||topic==='moon'?<EarthGlyph kind={topic==='earth'?'layers':'moon'}/>:<LifeGlyph kind={{plants:'leaf',body:'heart',ecosystem:'pond',nature:'house'}[topic]}/>}</svg><p>図の矢印や、条件を変えたときの違いに注目しましょう。</p></div><button type="button" className="primary" onClick={()=>go(1)}>Unit 1から学ぶ →</button></section><div className="unit-grid">{course.units.map((u,i)=><button type="button" className="unit-card" key={u.id} onClick={()=>go(i+1)}><span className="unit-number">UNIT {i+1}</span><h3><ContentLabel links={false}>{u.title}</ContentLabel></h3><ContentParagraph compact>{u.goal}</ContentParagraph><strong>学んでみる →</strong></button>)}</div></>:<><div className="steps">{['読んでみよう','より深く学ぼう','練習問題'].map((s,i)=><button type="button" key={s} className={step===i?'current':''} aria-current={step===i?'step':undefined} onClick={()=>change(i)}><span>{i+1}</span>{s}</button>)}</div><section className="lesson-card" key={`${unit}-${step}`}>
 {step===0?<><h2>読んでみよう</h2><ContentParagraph>{current.paragraphs[0]}</ContentParagraph><ContentParagraph>{current.paragraphs[1]}</ContentParagraph><Activity unit={current}/><button type="button" className="primary" onClick={()=>change(1)}>より深く学ぼうへ →</button></>:step===1?<><Reference unit={current}/><ContentParagraph className="source-note">参考資料：{course.sources.map((s,i)=><span key={s.url}>{i?' ／ ':''}<a href={s.url} target="_blank" rel="noreferrer"><ContentLabel links={false}>{s.title}</ContentLabel></a></span>)}</ContentParagraph><div className="button-row"><button type="button" className="secondary" onClick={()=>change(0)}>← 読んでみように戻る</button><button type="button" className="primary" onClick={()=>change(2)}>練習問題へ →</button></div></>:<Practice unit={current} last={unit===course.units.length} question={course.introduction.question}/>}</section><div className="button-row"><button type="button" className="secondary" onClick={()=>go(unit-1)}>← {unit===1?'Introduction':'前のUnit'}</button><button type="button" className="primary" onClick={()=>go(unit===course.units.length?0:unit+1)}>{unit===course.units.length?'単元の案内へ':'次のUnitへ →'}</button></div></>}
 <ContentParagraph className="combustion-safety">{course.safety}</ContentParagraph><p className="source-note">回答・操作はこの画面内だけの一時状態です。Unitやステップを離れると消えます。履修・成績は保存しません。AI先生へ答案や操作値を自動送信しません。</p></main></div><TeacherChat open={chat} onOpen={()=>setChat(true)} onClose={()=>setChat(false)} gradeId="grade6" subjectId="science" topic={topic} unit={unit} title={current?.title||course.title} stage={unit===0?'overview':step===0?'reading':step===1?'reference':'assessment'} values={[]} leveled={false}/></div>;
}
