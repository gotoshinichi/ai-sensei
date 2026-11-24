'use client';
import {useState} from 'react';
import ContentParagraph from '@/components/ContentText';
import CourseNavigation from '@/components/CourseNavigation';
import TeacherChat from '@/components/TeacherChat';
import {scrollToPageTop} from '@/lib/scrollToPageTop';
import {type ScienceCourse} from './scienceContent';
import {ScienceLab,DeepFigure,IntroFigure} from './ScienceFigures';
import ScienceQuiz from './ScienceQuiz';
import {DissolvingDeepFigure} from './SolubilityFigures';

export default function ScienceCourseView({course,initialUnit=0}:{course:ScienceCourse;initialUnit?:number}){
 const [step,setStep]=useState(0),[chat,setChat]=useState(false);
 const unit=initialUnit,current=course.units[unit-1];
 const go=(n:number)=>{window.location.hash=`science/course/${course.slug}${n?`/unit/${n}`:''}`;scrollToPageTop()};
 const change=(n:number)=>{setStep(n);setChat(false);scrollToPageTop()};
 const mode=current?.id.slice(course.slug.length+1);
 return <div className="course-layout"><CourseNavigation grade={5} subject="理科" title={course.title} selected={unit} onSelect={go} items={[{label:'Introduction',title:'この単元で学ぶこと'},...course.units.map((u,i)=>({label:`Unit ${i+1}`,title:u.title}))]}/><main className="curriculum-page fraction-lesson combustion-course g5s-course">
 <p className="eyebrow">小学5年生 · 理科 ／ {course.domain}</p><h1>{current?.title??course.title}</h1><div className="goal-box"><div><small>{current?`Unit ${unit} の目標`:'この単元の目標'}</small><ContentParagraph>{current?.goal??course.goal}</ContentParagraph></div></div>
 {!current?<><section className="lesson-card"><p className="eyebrow">INTRODUCTION</p><h2>最後に、この問いを説明しよう</h2><ContentParagraph>{course.introduction.question}</ContentParagraph><IntroFigure slug={course.slug}/><ContentParagraph>{course.introduction.message}</ContentParagraph><p>これまでの学び：{course.prerequisites}</p><ContentParagraph className="combustion-safety">{course.safety}</ContentParagraph><button type="button" className="primary" onClick={()=>go(1)}>Unit 1から学ぶ →</button></section><div className="unit-grid">{course.units.map((u,i)=><button type="button" className="unit-card" key={u.id} onClick={()=>go(i+1)}><span className="unit-number">UNIT {i+1}</span><h3>{u.title}</h3><ContentParagraph compact>{u.goal}</ContentParagraph><strong>学んでみる →</strong></button>)}</div></>:<><div className="steps">{['読んでみよう','より深く学ぼう','練習問題'].map((title,i)=><button type="button" key={title} className={step===i?'current':''} aria-current={step===i?'step':undefined} onClick={()=>change(i)}><span>{i+1}</span>{title}</button>)}</div><section className="lesson-card" key={`${unit}:${step}`}>
 {step===0?<><h2>読んでみよう</h2>{current.text.slice(0,course.slug==='dissolving'?undefined:2).map(p=><ContentParagraph key={p}>{p}</ContentParagraph>)}<h3>確かめてみよう</h3><ContentParagraph>{current.activity}</ContentParagraph><ScienceLab slug={course.slug} mode={mode}/>{current.text.slice(course.slug==='dissolving'?current.text.length:2).map(p=><ContentParagraph key={p}>{p}</ContentParagraph>)}<div className="reading-takeaway"><strong>予想と結果を結び付けよう</strong><p>何を変え、何をそろえましたか。観察したことを一つ挙げ、そこから分かることを自分の言葉で説明してみよう。</p></div><button type="button" className="primary" onClick={()=>change(1)}>より深く学ぼうへ →</button></>:step===1?<div className="science-reference-page"><h2>より深く学ぼう</h2><h3>{current.furtherReading.title}</h3>{current.furtherReading.sections.map((section,i)=><section key={section.title}><h3>{section.title}</h3><ContentParagraph>{section.text}</ContentParagraph>{course.slug==='dissolving'&&<DissolvingDeepFigure mode={mode} index={i}/>}
{(course.slug!=='dissolving'&&i===0||course.slug==='dissolving'&&mode==='mass'&&i===0)&&<figure className="g5s-figure"><figcaption>しくみや条件を図で確かめよう</figcaption><DeepFigure slug={course.slug} mode={mode}/></figure>}</section>)}<ContentParagraph className="reading-takeaway">{current.furtherReading.reflection}</ContentParagraph><p>ここで紹介した発展の仕組みは、すべて暗記する必要はありません。基本の実験を説明する手がかりとして使おう。</p><div className="button-row"><button type="button" className="secondary" onClick={()=>change(0)}>← 読んでみように戻る</button><button type="button" className="primary" onClick={()=>change(2)}>練習問題へ →</button></div></div>:<ScienceQuiz questions={current.questions} tasks={current.writingTasks} topic={course.topic as `g5-${string}`} unit={unit}/>}
 </section><div className="button-row"><button type="button" className="secondary" onClick={()=>go(unit-1)}>← {unit===1?'Introduction':'前のUnit'}</button><button type="button" className="primary" onClick={()=>go(unit===course.units.length?0:unit+1)}>{unit===course.units.length?'単元の案内へ':'次のUnitへ →'}</button></div><ContentParagraph className="combustion-safety">{course.safety}</ContentParagraph></>}
 <p className="source-note">操作・答案・記述は画面内だけの一時状態です。学習段階やUnitを離れると消え、成績は保存しません。AI先生には答案や操作値を自動送信しません。最後の文章題は、送信ボタンを押したときだけ説明文をAI添削へ送ります。</p><div className="source-note">参考資料：{course.sources.map((source,i)=><span key={source.url}>{i?' ／ ':''}<a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></span>)}</div>
 </main><TeacherChat gradeId="grade5" subjectId="science" topic={course.topic as `g5-${string}`} unit={unit} stage={unit===0?'overview':step===0?'reading':step===1?'reference':'assessment'} title={current?.title??course.title} values={[]} leveled={false} open={chat} onOpen={()=>setChat(true)} onClose={()=>setChat(false)}/>
 </div>;
}
