'use client';
import ContentParagraph from '@/components/ContentText';


import {useEffect} from 'react';
import Link from 'next/link';
import {ArrowRight, BookOpen, Sparkles} from 'lucide-react';

export default function GradeSelection() {
  useEffect(() => {
    // Preserve bookmarks from the original grade 6 SPA.
    const redirect = () => {
      const hash = window.location.hash;
      if (/^#(?:home|math|science|workbook(?:\/.*)?|learn\/.*)$/.test(hash)) {
        window.location.replace('/grade6' + window.location.search + hash);
      }
    };
    redirect();
    window.addEventListener('hashchange', redirect);
    return () => window.removeEventListener('hashchange', redirect);
  }, []);

  return <div className="subject-theme"><main className="curriculum-page subject-home">
    <p className="eyebrow">まなびのアトリエ</p>
    <h1>「なるほど！」を、見つけよう。</h1>
    <ContentParagraph className="subject-intro">算数も、理科も、自分のペースで。<br/>学びたい学年を選んでね。</ContentParagraph>
    <div className="subject-grid">
      {[5, 6].map(grade => <Link key={grade} href={`/grade${grade}`} className={`subject-card grade-card ${grade === 5 ? 'subject-math' : 'subject-science'}`}>
        <span className="subject-icon">{grade === 5 ? <Sparkles size={36} aria-hidden="true"/> : <BookOpen size={36} aria-hidden="true"/>}</span>
        <small>GRADE {grade}</small><h2>小学{grade}年生</h2>
        <p>算数・理科・算数と理科の問題集</p>
        <span className="subject-topics">{grade === 5 ? '教材はただいま準備中です' : '単元で学び、問題集で使ってみよう'}</span>
        <strong>小学{grade}年生のページへ <ArrowRight size={18} aria-hidden="true"/></strong>
      </Link>)}
    </div>
  </main></div>;
}
