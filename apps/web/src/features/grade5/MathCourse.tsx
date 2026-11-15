'use client';
import {useState} from 'react';
import CourseNavigation from '@/components/CourseNavigation';
import TeacherChat from '@/components/TeacherChat';
import WritingPractice from '@/components/WritingPractice';
import CalculationSteps from '@/components/CalculationSteps';
import {FractionText} from '@/components/FractionVisuals';
import {scrollToPageTop} from '@/lib/scrollToPageTop';
import MathLab, {MathDiagram} from './MathLab';
import MathQuiz from './MathQuiz';
import {DivisorReading} from './DivisorDiagram';
import {DecimalShiftReading} from './DecimalShiftDiagram';
import ChallengePicture from './ChallengePicture';
import {UnlikePieces} from './FractionReasoning';
import {ConstructionPicture} from './ConstructionLab';
import {CircleBounds} from './GeometryFigures';
import type {Grade5Course,Grade5Unit} from './mathContent';
const stages=['読んでみよう','さわってみよう','練習問題'];
function References({items}:{items:Grade5Unit['references']}) {
 return items.length?<aside className="g5-references"><h2>参考・復習</h2>{items.map(r=><div key={r.href}><a href={r.href}>{r.label}</a><p>{r.explanation}</p></div>)}</aside>:null;
}
function Example({example}:{example:Grade5Unit['example']}) {
 return <section className="g5-example"><h3>{example.prompt}</h3>{example.formula&&<CalculationSteps text={example.formula}/>}<p><strong>答え：<FractionText text={example.answer}/></strong></p><p><FractionText text={example.reason}/></p></section>;
}
function Unit({u,topic,stage,onStage}:{u:Grade5Unit;topic:`g5-${string}`;stage:number;onStage:(s:number)=>void}) {
 const firstFigure=['triangle-angles','polygon-angles','circle-bounds'].includes(u.lab.kind);
 const exampleFigure=['multiples','multiply','division-meaning','division-method','remainder','reduction','common-denominator'].includes(u.lab.kind);
 const custom=['divisors','place-step','construction'].includes(u.lab.kind);
 return <section className="fraction-lesson"><h1>{u.title}</h1><div className="goal-box">目標：{u.goal}</div><div className="steps">{stages.map((label,i)=><button type="button" key={label} className={stage===i?'current':''} aria-pressed={stage===i} onClick={()=>onStage(i)}>{i+1} {label}</button>)}</div>
  {stage===0?<><h2>考え方を読んでみよう</h2>
   {firstFigure&&<MathDiagram lab={u.lab} n={u.lab.initial}/>}
   {u.id==='g5-fraction-add-u1'&&<UnlikePieces/>}{u.id==='g5-fraction-add-u2'&&<UnlikePieces subtract/>}
   {u.text.split('\n').map((p,i)=><p key={i}><FractionText text={p}/></p>)}
   <section className="g5-example"><h2>例題</h2><p><FractionText text={u.example.prompt}/></p>
    {exampleFigure&&<MathDiagram lab={u.lab} n={u.lab.initial}/>}
    {u.lab.kind==='divisors'&&<DivisorReading lab={u.lab}/>}
    {u.lab.kind==='place-step'&&<DecimalShiftReading lab={u.lab}/>}
    {u.lab.kind==='construction'&&[0,1,2].map(m=><section key={m}><h3>{['三つの辺で決める','二辺とその間の角で決める','一辺と両端の角で決める'][m]}</h3><ConstructionPicture method={m} step={4}/></section>)}
    <h3>考え方と計算</h3>{u.example.formula&&<CalculationSteps text={u.example.formula}/>}<p><strong>答え：<FractionText text={u.example.answer}/></strong></p><p><FractionText text={u.example.reason}/></p>
   </section>
   {!firstFigure&&!exampleFigure&&!custom&&<><h3>図で確かめる</h3><p>示された条件をもとに、量や形の関係を見てみよう。</p><MathDiagram lab={u.lab} n={u.lab.initial}/></>}
   {u.extraExamples.length>0&&<section><h2>ほかの例でも確かめよう</h2>{u.extraExamples.map(e=><Example key={e.prompt} example={e}/>)}</section>}
   <References items={u.references}/><button type="button" className="primary" onClick={()=>onStage(1)}>さわってみよう →</button>
  </>:stage===1?<><MathLab lab={u.lab}/><button type="button" className="primary" onClick={()=>onStage(2)}>練習問題へ →</button></>:<><MathQuiz questions={u.questions}/><WritingPractice gradeId="grade5" topic={topic} unit={Number(u.id.split('-u').pop())} tasks={u.writingTasks}/></>}
 </section>;
}
export default function MathCourse({course,initialUnit=0}:{course:Grade5Course;initialUnit?:number}) {
 const [unit,setUnit]=useState(initialUnit),[stage,setStage]=useState(0),[chat,setChat]=useState(false);
 const go=(i:number)=>{setUnit(i);setStage(0);scrollToPageTop()};
 const step=(i:number)=>{setStage(i);scrollToPageTop()};
 const topic=course.topic as `g5-${string}`;
 return <div className="course-layout"><CourseNavigation grade={5} title={course.title} items={[{label:'Introduction',title:course.introduction.title},...course.units.map((u,i)=>({label:`Unit ${i+1}`,title:u.title}))]} selected={unit} onSelect={go}/><main className="curriculum-page"><p className="eyebrow">小学5年生 ／ {course.domain}</p>{unit===0?<section className="fraction-lesson"><h1>{course.introduction.title}</h1><p>これまでの学び：{course.prerequisites}</p>{course.introduction.note&&<p>{course.introduction.note}</p>}{course.topic==='g5-polygons-circle'&&<CircleBounds diameter={10}/>}<References items={course.units[0].references}/><div className="challenge-intro"><h2>最後に、この問題を解こう</h2><p><FractionText text={course.introduction.challenge}/></p><ChallengePicture course={course}/><figure className="g5-scene" aria-label="問題の条件を整理した図">{course.introduction.scene.map((s,i)=><div key={s}><span>{i+1}</span><strong><FractionText text={s}/></strong></div>)}<figcaption>条件を結び付けて、答えと理由を考えよう。</figcaption></figure><p>今は解けなくても大丈夫。全部学んだら、自分で式を選び、単位をつけて答え、理由を説明してみよう。</p></div><div className="unit-grid">{course.units.map((u,i)=><button type="button" className="unit-card" key={u.id} onClick={()=>go(i+1)}><span className="unit-number">UNIT {i+1}</span><h3>{u.title}</h3><p>{u.goal}</p><strong>学んでみる →</strong></button>)}</div></section>:<><Unit key={course.units[unit-1].id} u={course.units[unit-1]} topic={topic} stage={stage} onStage={step}/><div className="button-row"><button type="button" className="secondary" onClick={()=>go(unit-1)}>{unit===1?'← Introduction':'← 前のUnit'}</button><button type="button" className="primary" onClick={()=>go(unit===course.units.length?0:unit+1)}>{unit===course.units.length?'単元の案内へ':'次のUnitへ →'}</button></div></>}<p className="source-note">Unitや学習段階を離れると、その画面の入力は消えます。履修・成績は保存しません。答案や操作値は先生に自動送信されません。記述は送信ボタンを押したときだけAIに送ります。</p><TeacherChat gradeId="grade5" subjectId="math" topic={topic} unit={unit} title={unit?course.units[unit-1].title:course.title} stage={unit===0?'overview':stage===0?'reading':stage===1?'practice':'assessment'} values={[]} leveled={false} open={chat} onOpen={()=>setChat(true)} onClose={()=>setChat(false)}/></main></div>;
}
