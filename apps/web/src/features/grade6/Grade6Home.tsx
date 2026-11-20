'use client';
import ContentParagraph from '@/components/ContentText';

import {scrollToPageTop} from '@/lib/scrollToPageTop';

import {useEffect, useState, type ReactNode} from 'react';
import {ArrowRight, BookOpen, Calculator, FlaskConical} from 'lucide-react';
import MathCurriculum from './MathCurriculum';
import ScienceCurriculum from './ScienceCurriculum';
import IntegratedWorkbook from './IntegratedWorkbook';
import {workbookUnits, type WorkbookUnit} from '@/lib/integratedWorkbook';

export default function Grade6Home({statistics}:{statistics:ReactNode}){
 const [route,setRoute]=useState('home');
 const [workbookRoute,setWorkbookRoute]=useState('workbook');
 useEffect(()=>{
  const sync=()=>{
   const next=window.location.hash.slice(1)||'home';
   setRoute(next);
   if(next==='workbook'||next.startsWith('workbook/'))setWorkbookRoute(next);
   scrollToPageTop();
  };
  sync();window.addEventListener('hashchange',sync);
  return ()=>window.removeEventListener('hashchange',sync);
 },[]);
 const choose=(next:'math'|'science'|'workbook'|null)=>{window.location.hash=next||'home'};
 const [,linkedSubject,topic]=route.split('/');
 const linkedUnit=Object.prototype.hasOwnProperty.call(workbookUnits,topic)?workbookUnits[topic as WorkbookUnit]:undefined;
 const isLesson=route.startsWith('learn/')&&linkedUnit?.subject===linkedSubject;
 const directMath=route.match(/^math\/course\/(fractions|circle|expressions|equations|wordproblems)(?:\/unit\/([1-9]\d*))?$/);
 const subject=directMath?'math':isLesson?linkedSubject:route;
 const isWorkbook=route==='workbook'||route.startsWith('workbook/');
 return <>
  <div hidden={!isWorkbook}><IntegratedWorkbook problemId={workbookRoute.split('/')[1]||''}/></div>
  {isLesson&&<div className="curriculum-return workbook-return"><a href={`#${workbookRoute}`}>← 問題集に戻る</a><span>前提となる単元を復習中</span></div>}
  {subject==='math'?<MathCurriculum key={route} statistics={statistics} initialTopic={directMath?directMath[1]:isLesson?topic:''} initialUnit={directMath?Number(directMath[2]||0):0} onBack={()=>choose(null)}/>:subject==='science'?<ScienceCurriculum key={route} initialTopic={isLesson?topic:null} onBack={()=>choose(null)}/>:!isWorkbook&&<div className="subject-theme"><main className="curriculum-page subject-home">
  <p className="eyebrow">まなびのアトリエ ／ 小学6年生</p>
  <h1>今日は、どんな発見をしよう？</h1>
  <ContentParagraph className="subject-intro">数のふしぎも、自然のふしぎも。<br/>気になる科目から、学びをはじめよう。</ContentParagraph>
  <div className="subject-grid">
   <button className="subject-card subject-math" onClick={()=>choose('math')}>
    <span className="subject-icon"><Calculator size={36} aria-hidden="true"/></span><small>MATHEMATICS</small>
    <h2>算数</h2><ContentParagraph compact>数や形の関係を見つけて、<br/>「なぜ？」を筋道立てて考えよう。</ContentParagraph>
    <span className="subject-topics">数と計算 · 図形 · 変化と関係 · データの活用</span>
    <strong>算数の単元を選ぶ <ArrowRight size={18} aria-hidden="true"/></strong>
   </button>
   <button className="subject-card subject-science" onClick={()=>choose('science')}>
    <span className="subject-icon"><FlaskConical size={36} aria-hidden="true"/></span><small>SCIENCE</small>
    <h2>理科</h2><ContentParagraph compact>自然や身近なものを見つめて、<br/>予想と確かめる力を育てよう。</ContentParagraph>
    <span className="subject-topics">物質とエネルギー · 生命 · 地球と宇宙</span>
    <strong>理科の単元を選ぶ <ArrowRight size={18} aria-hidden="true"/></strong>
   </button>
   <button className="subject-card subject-workbook" onClick={()=>choose('workbook')}>
    <span className="subject-icon"><BookOpen size={36} aria-hidden="true"/></span><small>MATH × SCIENCE</small>
    <h2>算数と理科の問題集</h2><ContentParagraph compact>長い文章から手がかりを見つけ、<br/>ふたつの教科の知識で解き明かそう。</ContentParagraph>
    <span className="subject-topics">小6の知識を活用 · 長文8題 · <span aria-hidden="true">🌶️</span> 4段階の難易度 · 単元リンク付き</span>
    <strong>問題集に挑戦する <ArrowRight size={18} aria-hidden="true"/></strong>
   </button>
  </div>
  <p className="subject-footnote">単元で学び、問題集で使ってみよう。問題集から、必要な単元をいつでも復習できます。</p>
 </main></div>}
 </>;
}
