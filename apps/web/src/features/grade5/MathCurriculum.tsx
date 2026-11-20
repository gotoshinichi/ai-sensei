'use client';
import {ContentLabel} from '@/components/ContentText';

import {useState} from 'react';
import TeacherChat from '@/components/TeacherChat';
import MathCourse from './MathCourse';
import MathReview from './MathReview';
import {grade5Courses,grade5Domains,grade5Course} from './mathContent';
export default function MathCurriculum({route='math'}:{route?:string}) {
 const [chat,setChat]=useState(false);
 const [,kind,id,unitMarker,unitText]=route.split('/');
 const course=kind==='course'&&id?grade5Course(id):undefined;
 const initialUnit=course&&unitMarker==='unit'&&/^\d+$/.test(unitText||'')&&Number(unitText)>=1&&Number(unitText)<=course.units.length?Number(unitText):0;
 const review=kind==='review'&&grade5Domains.some(d=>d[0]===id)?id:undefined;
 return <><div className="curriculum-return"><a className="secondary" href="#home">← 科目を選ぶ</a>{(kind||course||review)&&<a className="secondary" href="#math">← 小学5年生の算数メニュー</a>}<span>小学5年生 ／ 算数{course?` ／ ${course.title}`:''}</span></div>{course?<MathCourse key={`${course.topic}-${initialUnit}`} course={course} initialUnit={initialUnit}/>:review?<MathReview key={review} domain={review}/>:<main className="curriculum-page"><p className="eyebrow">小学5年生 · 算数</p><h1>学びたい単元を選ぼう</h1><p>数、図形、関係、データ。小さな発見をつなげよう。</p><p>学習指導要領にそって、読んで・さわって・練習して学ぼう。</p>{kind&&<p role="status">その単元は見つかりませんでした。下のメニューから選んでください。</p>}{grade5Domains.map(title=><section key={title}><h2>{title}</h2><div className="curriculum-items">{grade5Courses.filter(c=>c.domain===title).map(c=><button type="button" key={c.topic} onClick={()=>{window.location.hash=`math/course/${c.topic}`}}><strong><ContentLabel links={false}>{c.title}</ContentLabel></strong><span>Introduction ＋ {c.units.length}ユニット →</span></button>)}<button type="button" className="domain-review-card" onClick={()=>{window.location.hash=`math/review/${title[0]}`}}><strong>{title} まとめの練習問題</strong><span>{grade5Courses.filter(c=>c.domain===title).reduce((n,c)=>n+c.reviewQuestions.length,0)}問 ／ 10問ずつ・単元別・解き直し →</span></button></div></section>)}<TeacherChat gradeId="grade5" subjectId="math" topic="g5-curriculum" unit={0} stage="overview" title="小学5年生の算数" values={[]} leveled={false} open={chat} onOpen={()=>setChat(true)} onClose={()=>setChat(false)}/></main>}</>;
}
