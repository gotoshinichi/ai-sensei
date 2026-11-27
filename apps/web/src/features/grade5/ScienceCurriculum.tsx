'use client';

import {ArrowRight, FlaskConical} from 'lucide-react';
import {scienceDomains, scienceTopics} from './scienceTopics';
import {scienceCourse} from './scienceContent';
import ScienceCourseView from './ScienceCourse';
import ScienceReview, {scienceReviewBanks} from './ScienceReview';

export default function ScienceCurriculum({route}: {route: string}) {
  const [,kind,id,unitMarker,unitText,...extra] = route.split('/');
  const published = kind === 'course' ? scienceCourse(id) : undefined;
  const validUnit = published && unitMarker === 'unit' && /^\d+$/.test(unitText || '') && Number(unitText) >= 1 && Number(unitText) <= published.units.length && extra.length === 0;
  const course = published && (route === `science/course/${id}` || validUnit) ? published : undefined;
  const current = scienceTopics.find(topic => route === `science/course/${topic.id}` || (course && topic.id === id));
  const review = /^science\/review\/[ABC]$/.test(route) ? id as keyof typeof scienceReviewBanks : undefined;
  return <div className="science-theme">
    <div className="curriculum-return">
      <a className="secondary" href="#home">← 科目を選ぶ</a>
      {route !== 'science' && <a className="secondary" href="#science">← 理科の単元一覧</a>}
      <span>小学5年生 ／ 理科{current && ` ／ ${current.title}`}</span>
    </div>
    {course ? <ScienceCourseView key={route} course={course} initialUnit={validUnit ? Number(unitText) : 0}/> : review ? <ScienceReview key={review} domain={review}/> : <div className="science-overview"><main className="curriculum-page science-page">
      {current ? <section className="science-detail">
        <p className="eyebrow">{current.group} ／ 単元の案内</p>
        <h1>{current.title}</h1>
        <p className="science-question">{current.question}</p>
        <h2>この単元で目指すこと</h2><p>{current.goal}</p>
        <h2>学びのキーワード</h2>
        <ul className="science-keywords">{current.keywords.map(word => <li key={word}>{word}</li>)}</ul>
        <div className="science-preparing"><strong>この単元の教材は準備中です</strong><p>授業や練習問題は、これから用意していきます。</p></div>
        <a className="secondary" href="#science">ほかの単元を見てみよう</a>
      </section> : <>
        <p className="eyebrow">小学5年生 · 理科</p>
        <h1>自然の「なぜ？」を、見つけよう。</h1>
        <p>予想して、調べ方を考えて、確かめる。身近なふしぎから学ぼう。</p>
        {route !== 'science' && <p role="status">その単元は見つかりませんでした。下の一覧から選んでください。</p>}
        <div className="science-banner"><FlaskConical size={32} aria-hidden="true"/><div><strong>学びたい単元を選ぼう</strong><p>全10単元を公開しています。図で確かめ、原理への問いを深く考え、自分の言葉で説明しよう。</p></div><span>{scienceTopics.length}の単元</span></div>
        {scienceDomains.map(group => <section key={group}>
          <h2>{group}</h2>
          <div className="science-topic-grid">{scienceTopics.filter(topic => topic.group === group).map(topic =>
            <button type="button" className="science-topic" key={topic.id} onClick={() => {window.location.hash = `science/course/${topic.id}`;}}>
              <span className="science-status">{scienceCourse(topic.id) ? `授業公開中 · ${scienceCourse(topic.id)!.units.length} Units` : '単元の案内 · 教材準備中'}</span>
              <h3>{topic.title}</h3><p>{topic.question}</p>
              <strong>学ぶことを見る <ArrowRight size={15} aria-hidden="true"/></strong>
            </button>)}{<button type="button" className="science-topic domain-review-card" onClick={()=>{window.location.hash=`science/review/${group[0]}`}}><span className="science-status">全{scienceReviewBanks[group[0] as keyof typeof scienceReviewBanks].questions.length}問 · 分野の復習</span><h3>{group} まとめの練習問題</h3><p>10問ずつ、単元別にも。間違えた問題を解き直そう。</p><strong>練習を始める <ArrowRight size={15} aria-hidden="true"/></strong></button>}</div>
        </section>)}
      </>}
      <p className="science-source">単元構成の出典：文部科学省『小学校学習指導要領（平成29年告示）解説 理科編』第３章 第３節（第５学年）。学ぶ内容を、このサイトの３分野に整理しています。</p>
    </main></div>}
  </div>;
}
