'use client';
import ContentParagraph, {ContentLabel} from '@/components/ContentText';


import {useEffect, useState} from 'react';
import {ArrowRight, BookOpen, Calculator, FlaskConical} from 'lucide-react';
import GradeNavigation from '@/components/GradeNavigation';
import {scrollToPageTop} from '@/lib/scrollToPageTop';
import MathCurriculum from './MathCurriculum';
import ScienceCurriculum from './ScienceCurriculum';

const entries = [
  {id: 'math', title: '算数', english: 'MATHEMATICS', icon: Calculator},
  {id: 'science', title: '理科', english: 'SCIENCE', icon: FlaskConical},
  {id: 'workbook', title: '算数と理科の問題集', english: 'MATH × SCIENCE', icon: BookOpen},
];

export default function Grade5App() {
  const [route, setRoute] = useState('home');
  useEffect(() => {
    const sync = () => {setRoute(window.location.hash.slice(1) || 'home'); scrollToPageTop();};
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  const selected = entries.find(entry => entry.id === route);

  return <>
    <GradeNavigation grade={5}/>
    {(route === 'math' || route.startsWith('math/')) ? <MathCurriculum route={route}/> : (route === 'science' || route.startsWith('science/')) ? <ScienceCurriculum route={route}/> : <div className="subject-theme"><main className="curriculum-page subject-home">
      <p className="eyebrow">まなびのアトリエ ／ 小学5年生</p>
      {selected ? <>
        <a className="back-link" href="#home">← 科目を選ぶ</a>
        <h1><ContentLabel>{selected.title}</ContentLabel></h1>
        <section className="grade-coming-soon"><selected.icon size={36} aria-hidden="true"/>
          <h2>ただいま準備中です</h2>
          <ContentParagraph>小学5年生の{selected.title}を、これから用意していきます。<br/>公開まで、楽しみに待っていてね。</ContentParagraph>
        </section>
      </> : <>
        <h1>新しい学びを、ここから。</h1>
        <ContentParagraph className="subject-intro">小学5年生の学びの入口です。<br/>算数の単元から学びを始めよう。</ContentParagraph>
        <div className="subject-grid">{entries.map(({id, title, english, icon: Icon}) =>
          <a key={id} href={`#${id}`} className={`subject-card grade-card subject-${id}`}>
            <span className="subject-icon"><Icon size={36} aria-hidden="true"/></span>
            <small>{english}</small><h2>{title}</h2><ContentParagraph compact>{id === 'math' ? '図や式を使って、考え方を確かめよう。' : id === 'science' ? '物のとけ方・ふりこ・電磁石を、図で確かめよう。' : '小学5年生の教材を準備しています。'}</ContentParagraph>
            <span className="subject-topics">{id === 'math' ? '読む · 操作 · 練習' : id === 'science' ? '物質とエネルギー · 生命 · 地球と宇宙' : '準備中'}</span>
            <strong>{title}の入口へ <ArrowRight size={18} aria-hidden="true"/></strong>
          </a>)}</div>
      </>}
    </main></div>}
  </>;
}
