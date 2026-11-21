'use client';
import ContentParagraph, {ContentLabel} from '@/components/ContentText';
import {scrollToPageTop} from '../lib/scrollToPageTop';
import {useState} from 'react';
import TeacherChat from './TeacherChat';
import CourseNavigation from './CourseNavigation';
import FractionCourseLesson from './FractionCourseLesson';
import MathFraction from './MathFraction';
import {ChallengePicture,FractionText} from './FractionVisuals';
import course from '../../../../content/courses/math-grade6/math-grade6-fractions/v2/course.json';

export default function Fractions({initialUnit=0}:{initialUnit?:number}){
 const [unit,setUnitRaw]=useState(initialUnit>=1&&initialUnit<=course.units.length?initialUnit-1:-1),[stage,setStage]=useState(0),[chat,setChat]=useState(false);
 const setUnit=(next:number)=>{setUnitRaw(next);setStage(0);scrollToPageTop()};
 return <div className="course-layout">
  <CourseNavigation title={course.title} items={[{label:'Introduction',title:course.introduction.title},...course.units.map((u,i)=>({label:`Unit ${i+1}`,title:u.title}))]} selected={unit+1} onSelect={i=>setUnit(i-1)}/>
  <main className="curriculum-page"><p className="eyebrow">小学6年生 ／ A 数と計算</p><h2><ContentLabel>{course.title}</ContentLabel></h2>
   {unit<0?<section className="fraction-lesson"><h1><ContentLabel>{course.introduction.title}</ContentLabel></h1><ContentParagraph>意味を知って、計算のしくみを見つけて、文章題へ。{course.units.length}つのUnitで少しずつ力をつけよう。</ContentParagraph>
    <div className="challenge-intro"><span className="eyebrow">最後にできるようになること</span><h2>ジュースを、何杯分配れるかな？</h2><ContentParagraph math>{course.introduction.challenge}</ContentParagraph><ChallengePicture/><p>今は解けなくても大丈夫。全部学んだら、自分で答えを見つけ、理由を説明してみよう。</p><details><summary>考える順番のヒント</summary><p>まず配る量を求め、次にその量にコップ何杯分が入るか考えます。</p></details></div>
    <details><summary>学ぶ前に：分数を思い出そう</summary><ContentParagraph><MathFraction n={2} d={3}/> は、1を3等分したものの2つ分。下の3が分母、上の2が分子です。</ContentParagraph><ContentParagraph><MathFraction n={1} d={2}/> と <MathFraction n={2} d={4}/> は同じ量。分子と分母を同じ数でわっても、値は変わりません。</ContentParagraph></details>
    <div className="unit-grid fraction-unit-grid">{course.units.map((u,i)=><button className="unit-card" key={u.id} onClick={()=>setUnit(i)}><div className="card-top"><span className="unit-number">UNIT {String(i+1).padStart(2,'0')}</span><span className="topic-tag">{i<3?'かけ算':i<5?'わり算':'文章題'}</span></div><div className="fraction-card-symbol" aria-hidden="true">{i<3?'×':i<5?'÷':'↗'}</div><h3><ContentLabel links={false}>{u.title}</ContentLabel></h3><ContentParagraph compact>{u.goal}</ContentParagraph><div className="card-footer"><span>{i===5?'チャレンジと文章題6問':'図・操作・計算練習10問'}</span><span>学んでみる →</span></div></button>)}</div><button className="primary" onClick={()=>setUnit(0)}>Unit 1をはじめる →</button>
   </section>:<><FractionCourseLesson key={course.units[unit].id} index={unit} onStage={setStage}/><div className="button-row"><button className="secondary" onClick={()=>setUnit(unit-1)}>← {unit===0?'Introduction':'前のUnit'}</button>{unit<course.units.length-1?<button className="primary" onClick={()=>setUnit(unit+1)}>Unit {unit+2}へ →</button>:<button className="secondary" onClick={()=>setUnit(-1)}>単元の案内へ戻る</button>}</div></>}
   <p className="source-note">体験版：Unitを離れると入力は消えます。答案・操作した値・メモは先生に自動送信されません。履修完了や成績はまだ保存しません。</p>
   <TeacherChat key={course.version} topic="fractions" open={chat} onOpen={()=>setChat(true)} onClose={()=>setChat(false)} unit={unit+1} title={unit<0?course.title:course.units[unit].title} stage={unit<0?'overview':stage===0?'reading':stage===1?'practice':'assessment'} values={[]} leveled={false}/>
  </main>
 </div>;
}
