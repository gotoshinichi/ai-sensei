'use client';
import ContentParagraph, {ContentLabel} from '@/components/ContentText';


import {useEffect, useRef, useState} from 'react';
import {difficultyLevels, workbookProblems, workbookUnits, type WorkbookUnit} from '@/lib/integratedWorkbook';

function UnitLinks({units}: {units: WorkbookUnit[]}) {
  return <ul className="workbook-unit-links">{units.map(id => {
    const unit = workbookUnits[id];
    return <li key={id}><a href={`#learn/${unit.subject}/${id}`}>{unit.subject === 'math' ? '算数' : '理科'} · <ContentLabel links={false}>{unit.title}</ContentLabel> ↗</a></li>;
  })}</ul>;
}

function Difficulty({level}: {level: number}) {
  return <span className="workbook-difficulty"><span aria-hidden="true">{'🌶️'.repeat(level)}</span> レベル{level} · <ContentLabel>{difficultyLevels[level - 1].label}</ContentLabel></span>;
}

export default function IntegratedWorkbook({problemId}: {problemId: string}) {
  const [filter, setFilter] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [evaluations, setEvaluations] = useState<Record<string, {busy?: boolean; feedback?: string; error?: string}>>({});
  const requests = useRef(new Map<string, AbortController>());
  useEffect(() => () => { requests.current.forEach(controller => controller.abort()); requests.current.clear(); }, []);
  async function evaluate(id: string, index: number) {
    const key = `${id}-${index}`;
    const text = (answers[key] || '').trim();
    if (!text || requests.current.has(key)) return;
    const controller = new AbortController();
    requests.current.set(key, controller);
    setEvaluations(previous => ({...previous, [key]: {busy: true}}));
    const timer = setTimeout(() => controller.abort(), 70000);
    try {
      const response = await fetch('/api/workbook/feedback', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({problem_id: id, question_index: index, text}), signal: controller.signal});
      const data = await response.json();
      if (!response.ok) throw new Error(typeof data.detail === 'string' ? data.detail : '入力内容を確認して、もう一度試してください。');
      if (typeof data.feedback !== 'string' || !data.feedback.trim()) throw new Error('評価を取得できませんでした。もう一度試してください。');
      setEvaluations(previous => ({...previous, [key]: {feedback: data.feedback}}));
    } catch (error) {
      setEvaluations(previous => ({...previous, [key]: {error: controller.signal.aborted ? '評価がタイムアウトしました。回答は残っています。もう一度試してください。' : error instanceof Error ? error.message : '接続できませんでした。もう一度試してください。'}}));
    } finally {
      clearTimeout(timer);
      requests.current.delete(key);
    }
  }
  const problem = workbookProblems.find(p => p.id === problemId);
  return <main className="curriculum-page workbook-page">
    <a className="back-link" href={problemId ? '#workbook' : '#home'}>← {problemId ? '問題集の一覧へ' : '科目を選ぶ'}</a>
    {problemId && !problem ? <><h1>この問題は見つかりませんでした</h1><a href="#workbook">問題集の一覧から選ぶ</a></> : problem ? <>
      <p className="eyebrow">小学6年生 ／ 算数と理科の問題集</p>
      <Difficulty level={problem.level}/><h1><ContentLabel>{problem.title}</ContentLabel></h1>
      <ContentParagraph>{problem.summary} <span>目安 {problem.minutes}分</span></ContentParagraph>
      <section className="workbook-prerequisites" aria-label="前提となる学習単元"><h2>取り組む前に学んでおく単元</h2><p>リンクから復習できます。画面上の「問題集に戻る」で、この問題に戻れます。</p><UnitLinks units={problem.prerequisites}/></section>
      <section className="workbook-reading"><p className="eyebrow">READ & THINK</p><h2>文章を読んで、条件を整理しよう</h2>{problem.reading.map((paragraph, i) => <ContentParagraph key={i}>{paragraph}</ContentParagraph>)}<p className="workbook-note">この物語・数値は学習用の架空のものです。実験を行うための手順ではありません。</p></section>
      <section aria-label="設問">{problem.questions.map((question, i) => {
        const key = `${problem.id}-${i}`;
        return <article className="workbook-question" key={key}>
          <h2>問{i + 1}</h2><ContentParagraph>{question.prompt}</ContentParagraph>
          <label htmlFor={`answer-${key}`}>答え・式・考え方</label>
          <textarea id={`answer-${key}`} value={answers[key] || ''} disabled={!!evaluations[key]?.busy} onChange={e => {setAnswers(previous => ({...previous, [key]: e.target.value})); setEvaluations(previous => ({...previous, [key]: {}}));}} rows={5} maxLength={4000} placeholder="数値には単位を付け、文章のどの条件を使ったかも書こう。"/>
          <p className="workbook-note">AIが回答を読んで、短くコメントします。名前や学校名は書かないでね。</p>
          <button className="primary" disabled={!!evaluations[key]?.busy || !(answers[key] || '').trim()} onClick={() => void evaluate(problem.id, i)}>{evaluations[key]?.busy ? 'AIが確認しています…' : 'AIに回答を評価してもらう'}</button>
          <div aria-live="polite" aria-busy={!!evaluations[key]?.busy}>
            {evaluations[key]?.feedback && <div className="workbook-solution"><h3>AIからのコメント</h3><ContentParagraph>{evaluations[key].feedback}</ContentParagraph><small>AIの評価には誤りがあることもあります。解説も確認しよう。</small></div>}
            {evaluations[key]?.error && <ContentParagraph className="error" role="alert">{evaluations[key].error}</ContentParagraph>}
          </div>
          <details><summary>ヒントを見る</summary><ContentParagraph>{question.hint}</ContentParagraph></details>
          <button className="secondary" aria-expanded={!!revealed[key]} aria-controls={`solution-${key}`} onClick={() => setRevealed(previous => ({...previous, [key]: !previous[key]}))}>{revealed[key] ? '解答・解説を閉じる' : '解答・解説と比べる'}</button>
          {revealed[key] && <div className="workbook-solution" id={`solution-${key}`}><h3>解答・解説</h3><ContentParagraph>{question.answer}</ContentParagraph><h3>この設問で使った単元</h3><UnitLinks units={question.units}/><p className="workbook-note">記述は解答例です。同じ意味を自分の言葉で説明できていれば大丈夫。AIのコメントと合わせて確認しよう。</p></div>}
        </article>;
      })}</section>
      <div className="workbook-finish"><label><input type="checkbox" checked={!!checked[problem.id]} onChange={e => setChecked(previous => ({...previous, [problem.id]: e.target.checked}))}/> 解説と比べて、使った知識を確認した</label><a href="#workbook">問題集の一覧に戻る →</a></div>
    </> : <>
      <p className="eyebrow">READ · CONNECT · SOLVE</p><h1>算数と理科の問題集</h1>
      <ContentParagraph className="workbook-intro">文章の中から手がかりを見つけ、算数と理科をつないで考えよう。<br/>小学6年生までの知識で取り組む、8つの長文問題です。</ContentParagraph>
      <div className="workbook-guide"><h2>問題への取り組み方</h2><p>① 前提の単元を確認 → ② 文章の条件を整理 → ③ 式と理由を書く → ④ AIのコメントと解説で確認</p><p>分からない単元はリンクから復習できます。難しいときはヒントを開いてみよう。</p></div>
      <div className="workbook-levels">{difficultyLevels.map(item => <div key={item.level}><Difficulty level={item.level}/><ContentParagraph>{item.description}</ContentParagraph></div>)}</div>
      <div className="workbook-filters" role="group" aria-label="難易度で絞り込み"><button className="secondary" aria-pressed={filter === 0} onClick={() => setFilter(0)}>すべて</button>{difficultyLevels.map(item => <button className="secondary" key={item.level} aria-pressed={filter === item.level} onClick={() => setFilter(item.level)}>レベル{item.level} · <ContentLabel links={false}>{item.label}</ContentLabel></button>)}</div>
      <ContentParagraph role="status">{workbookProblems.filter(p => !filter || p.level === filter).length}題を表示 ／ 確認済み {Object.values(checked).filter(Boolean).length} / 8題</ContentParagraph>
      <div className="workbook-grid">{workbookProblems.filter(p => !filter || p.level === filter).map(p => <article className="workbook-card" key={p.id}><Difficulty level={p.level}/><h2><a href={`#workbook/${p.id}`}><ContentLabel links={false}>{p.title}</ContentLabel></a></h2><ContentParagraph>{p.summary}</ContentParagraph><ContentParagraph className="workbook-note">目安 {p.minutes}分 · {p.questions.length}問{checked[p.id] && ' · ✓ 確認済み'}</ContentParagraph><h3>前提となる単元</h3><UnitLinks units={p.prerequisites}/><a className="workbook-start" href={`#workbook/${p.id}`}>問題に取り組む →</a></article>)}</div>
    </>}
    <p className="workbook-note">回答・AIのコメント・確認済みの印は、この画面を開いている間だけ保持されます。再読み込みするとリセットされます。</p>
  </main>;
}
