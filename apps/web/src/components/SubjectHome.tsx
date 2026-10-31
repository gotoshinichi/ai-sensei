'use client';
import {scrollToPageTop} from '../lib/scrollToPageTop';

import {useState, type ReactNode} from 'react';
import {ArrowRight, Calculator, FlaskConical} from 'lucide-react';
import MathCurriculum from './MathCurriculum';
import ScienceCurriculum from './ScienceCurriculum';

export default function SubjectHome({statistics}:{statistics:ReactNode}){
 const [subject,setSubject]=useState<'math'|'science'|null>(null);
 const choose=(next:typeof subject)=>{setSubject(next);scrollToPageTop()};
 if(subject==='math')return <MathCurriculum statistics={statistics} onBack={()=>choose(null)}/>;
 if(subject==='science')return <ScienceCurriculum onBack={()=>choose(null)}/>;
 return <div className="subject-theme"><main className="curriculum-page subject-home">
  <p className="eyebrow">まなびのアトリエ ／ 小学6年生</p>
  <h1>今日は、どんな発見をしよう？</h1>
  <p className="subject-intro">数のふしぎも、自然のふしぎも。<br/>気になる科目から、学びをはじめよう。</p>
  <div className="subject-grid">
   <button className="subject-card subject-math" onClick={()=>choose('math')}>
    <span className="subject-icon"><Calculator size={36} aria-hidden="true"/></span><small>MATHEMATICS</small>
    <h2>算数</h2><p>数や形の関係を見つけて、<br/>「なぜ？」を筋道立てて考えよう。</p>
    <span className="subject-topics">数と計算 · 図形 · 変化と関係 · データの活用</span>
    <strong>算数の単元を選ぶ <ArrowRight size={18} aria-hidden="true"/></strong>
   </button>
   <button className="subject-card subject-science" onClick={()=>choose('science')}>
    <span className="subject-icon"><FlaskConical size={36} aria-hidden="true"/></span><small>SCIENCE</small>
    <h2>理科</h2><p>自然や身近なものを見つめて、<br/>予想と確かめる力を育てよう。</p>
    <span className="subject-topics">物質とエネルギー · 生命 · 地球と宇宙</span>
    <strong>理科の単元を選ぶ <ArrowRight size={18} aria-hidden="true"/></strong>
   </button>
  </div>
  <p className="subject-footnote">算数は一部の授業を体験できます。理科は「物の燃え方と空気」「水よう液の性質」の授業を公開中です。</p>
 </main></div>;
}
