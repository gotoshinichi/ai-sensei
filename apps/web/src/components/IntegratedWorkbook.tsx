'use client';

import {useState} from 'react';
import {difficultyLevels, workbookProblems, workbookUnits, type WorkbookUnit} from '../lib/integratedWorkbook';

function UnitLinks({units}: {units: WorkbookUnit[]}) {
  return <ul className="workbook-unit-links">{units.map(id => {
    const unit = workbookUnits[id];
    return <li key={id}><a href={`#learn/${unit.subject}/${id}`}>{unit.subject === 'math' ? '算数' : '理科'} · {unit.title} ↗</a></li>;
  })}</ul>;
}

function Difficulty({level}: {level: number}) {
  return <span className="workbook-difficulty"><span aria-hidden="true">{'🌶️'.repeat(level)}</span> レベル{level} · {difficultyLevels[level - 1].label}</span>;
}

export default function IntegratedWorkbook({problemId}: {problemId: string}) {
  const [filter, setFilter] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const problem = workbookProblems.find(p => p.id === problemId);
  return <main className="curriculum-page workbook-page">
    <a className="back-link" href={problemId ? '#workbook' : '#home'}>← {problemId ? '問題集の一覧へ' : '科目を選ぶ'}</a>
    {problemId && !problem ? <><h1>この問題は見つかりませんでした</h1><a href="#workbook">問題集の一覧から選ぶ</a></> : problem ? <>
      <p className="eyebrow">小学6年生 ／ 算数と理科の問題集</p>
      <Difficulty level={problem.level}/><h1>{problem.title}</h1>
      <p>{problem.summary} <span>目安 {problem.minutes}分</span></p>
      <section className="workbook-prerequisites" aria-label="前提となる学習単元"><h2>取り組む前に学んでおく単元</h2><p>リンクから復習できます。画面上の「問題集に戻る」で、この問題に戻れます。</p><UnitLinks units={problem.prerequisites}/></section>
      <section className="workbook-reading"><p className="eyebrow">READ & THINK</p><h2>文章を読んで、条件を整理しよう</h2>{problem.reading.map((paragraph, i) => <p key={i}>{paragraph}</p>)}<p className="workbook-note">この物語・数値は学習用の架空のものです。実験を行うための手順ではありません。</p></section>
      <section aria-label="設問">{problem.questions.map((question, i) => {
        const key = `${problem.id}-${i}`;
        return <article className="workbook-question" key={key}>
          <h2>問{i + 1}</h2><p>{question.prompt}</p>
          <label htmlFor={`answer-${key}`}>答え・式・考え方</label>
          <textarea id={`answer-${key}`} value={answers[key] || ''} onChange={e => setAnswers(previous => ({...previous, [key]: e.target.value}))} rows={5} maxLength={4000} placeholder="数値には単位を付け、文章のどの条件を使ったかも書こう。"/>
          <details><summary>ヒントを見る</summary><p>{question.hint}</p></details>
          <button className="secondary" aria-expanded={!!revealed[key]} aria-controls={`solution-${key}`} onClick={() => setRevealed(previous => ({...previous, [key]: !previous[key]}))}>{revealed[key] ? '解答・解説を閉じる' : '解答・解説と比べる'}</button>
          {revealed[key] && <div className="workbook-solution" id={`solution-${key}`}><h3>解答・解説</h3><p>{question.answer}</p><h3>この設問で使った単元</h3><UnitLinks units={question.units}/><p className="workbook-note">記述は解答例です。同じ意味を自分の言葉で説明できていれば大丈夫。自動採点は行いません。</p></div>}
        </article>;
      })}</section>
      <div className="workbook-finish"><label><input type="checkbox" checked={!!checked[problem.id]} onChange={e => setChecked(previous => ({...previous, [problem.id]: e.target.checked}))}/> 解説と比べて、使った知識を確認した</label><a href="#workbook">問題集の一覧に戻る →</a></div>
    </> : <>
      <p className="eyebrow">READ · CONNECT · SOLVE</p><h1>算数と理科の問題集</h1>
      <p className="workbook-intro">文章の中から手がかりを見つけ、算数と理科をつないで考えよう。<br/>小学6年生までの知識で取り組む、8つの長文問題です。</p>
      <div className="workbook-guide"><h2>問題への取り組み方</h2><p>① 前提の単元を確認 → ② 文章の条件を整理 → ③ 式と理由を書く → ④ 解説と比べる</p><p>分からない単元はリンクから復習できます。難しいときはヒントを開いてみよう。</p></div>
      <div className="workbook-levels">{difficultyLevels.map(item => <div key={item.level}><Difficulty level={item.level}/><p>{item.description}</p></div>)}</div>
      <div className="workbook-filters" role="group" aria-label="難易度で絞り込み"><button className="secondary" aria-pressed={filter === 0} onClick={() => setFilter(0)}>すべて</button>{difficultyLevels.map(item => <button className="secondary" key={item.level} aria-pressed={filter === item.level} onClick={() => setFilter(item.level)}>レベル{item.level} · {item.label}</button>)}</div>
      <p role="status">{workbookProblems.filter(p => !filter || p.level === filter).length}題を表示 ／ 確認済み {Object.values(checked).filter(Boolean).length} / 8題</p>
      <div className="workbook-grid">{workbookProblems.filter(p => !filter || p.level === filter).map(p => <article className="workbook-card" key={p.id}><Difficulty level={p.level}/><h2><a href={`#workbook/${p.id}`}>{p.title}</a></h2><p>{p.summary}</p><p className="workbook-note">目安 {p.minutes}分 · {p.questions.length}問{checked[p.id] && ' · ✓ 確認済み'}</p><h3>前提となる単元</h3><UnitLinks units={p.prerequisites}/><a className="workbook-start" href={`#workbook/${p.id}`}>問題に取り組む →</a></article>)}</div>
    </>}
    <p className="workbook-note">入力した答えと確認済みの印は、この画面を開いている間だけ保持されます。再読み込みするとリセットされます。</p>
  </main>;
}
