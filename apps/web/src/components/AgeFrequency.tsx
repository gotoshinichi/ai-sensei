'use client';
import ContentParagraph, {ContentLabel} from '@/components/ContentText';

import {useId, useState} from 'react';
import JapanPopulation from './JapanPopulation';
import course from '../../../../content/courses/math-grade6/math-statistics-upper-elementary/v1/course.json';

const dataset=course.datasets.town_ages;
const starts=dataset.boundaries.slice(0,-1);
const counts=starts.map((lower,i)=>dataset.values.filter(age=>age>=lower&&age<dataset.boundaries[i+1]).length);
const label=(i:number)=>`${starts[i]}歳以上${dataset.boundaries[i+1]}歳未満`;

function AgeHistogram(){
  const id=useId();
  return <figure className="age-histogram"><figcaption><h3>同じ40人のヒストグラム</h3><p>棒の高さは、度数分布表の正しい人数と同じです。</p></figcaption>
    <svg viewBox="0 0 600 320" role="img" aria-labelledby={`${id}-title ${id}-desc`}>
      <title id={`${id}-title`}>みどり町で調べた40人の年齢のヒストグラム</title>
      <desc id={`${id}-desc`}>{counts.map((n,i)=>`${label(i)}は${n}人`).join('。')}。横軸は年齢、縦軸は人数。</desc>
      <text x="12" y="22">度数（人）</text>
      {[0,2,4,6,8,10].map(n=><g key={n}><line x1="45" x2="573" y1={260-n*21} y2={260-n*21} stroke="#dce5d9"/><text x="32" y={265-n*21} textAnchor="end">{n}</text></g>)}
      {counts.map((n,i)=><g key={i}><rect x={45+i*66} y={260-n*21} width="66" height={n*21} fill={i%2?'#8eaf99':'#5d9378'}/><text x={78+i*66} y={250-n*21} textAnchor="middle" fontWeight="700">{n}</text></g>)}
      <line x1="45" x2="573" y1="260" y2="260" stroke="#4a6855"/>
      {dataset.boundaries.map((n,i)=><g key={n}><line x1={45+i*66} x2={45+i*66} y1="260" y2="267" stroke="#4a6855"/><text x={45+i*66} y="285" textAnchor="middle">{n}</text></g>)}
      <text x="309" y="311" textAnchor="middle">年齢（歳） →</text>
    </svg><p>20歳以上30歳未満が8人で最も多く、70歳以上80歳未満が1人で最も少ないね。色は区間を見分けるためのものです。</p>
  </figure>;
}

export default function AgeFrequency({histogram=false,exercise=false}:{histogram?:boolean;exercise?:boolean}){
  const [answers,setAnswers]=useState<string[]>(starts.map(()=>''));
  const [checked,setChecked]=useState(false);
  const [showSolution,setShowSolution]=useState(false);
  const [sorted,setSorted]=useState(false);
  const valid=answers.map(v=>/^\d+$/.test(v)&&Number(v)<=dataset.values.length);
  const correct=answers.map((v,i)=>valid[i]&&Number(v)===counts[i]);
  const allCorrect=checked&&correct.every(Boolean);
  const reveal=!exercise||showSolution||allCorrect;
  const displayed=sorted?[...dataset.values].sort((a,b)=>a-b):dataset.values;
  return <section className="age-frequency">
    <h2>{exercise?'40人の年齢から、度数分布表を作ろう':'例：町の年齢を整理しよう'}</h2>
    <ContentParagraph><b><ContentLabel>{dataset.title}</ContentLabel></b> ／ 区間の幅：10歳 ／ 全8区間</ContentParagraph><ContentParagraph className="muted">{dataset.description}</ContentParagraph>
    <div className="age-data"><h3>もとのデータ（歳）</h3><p>1つの数字が1人。同じ数字も省略しないで数えてね。</p><button className="secondary" onClick={()=>setSorted(!sorted)}>{sorted?'もとの順番に戻す':'小さい順に並べる'}</button>
      <ol className="age-values" aria-label="40人の年齢">{displayed.map((n,i)=><li key={i}><small>{i+1}人目</small><b>{n}</b></li>)}</ol>
    </div>
    <div className="reading-takeaway"><b>境目に注意</b><p>0〜10歳の区間は「0歳以上10歳未満」。9歳はここ、10歳は「10歳以上20歳未満」に入ります。</p></div>
    {exercise&&<p>下の8つの欄に人数を入力して「答え合わせ」を押そう。分からない区間は空欄のままでも確認できます。</p>}
    <table className="frequency-table age-table"><caption>{exercise?'自分で作る度数分布表':'度数分布表（解答例）'}</caption><thead><tr><th scope="col">年齢の区間</th><th scope="col">度数（人）</th>{exercise&&<th scope="col">確認</th>}</tr></thead><tbody>
      {starts.map((_,i)=><tr key={i}><th scope="row">{label(i)}</th><td>{exercise?<input type="number" min="0" max="40" step="1" inputMode="numeric" aria-label={`${label(i)}の度数`} aria-invalid={checked&&!correct[i]} value={answers[i]} onChange={e=>{setAnswers(a=>a.map((v,j)=>j===i?e.target.value:v));setChecked(false);setShowSolution(false);}}/>:counts[i]}</td>{exercise&&<td>{checked?(correct[i]?'✓ 正解':!answers[i]?'未入力':!valid[i]?'0〜40の整数':'もう一度数えよう'):'—'}</td>}</tr>)}
    </tbody><tfoot><tr><th scope="row">合計</th><td>{exercise?(valid.every(Boolean)?answers.reduce((s,v)=>s+Number(v),0)+'人':'入力中'):dataset.values.length+'人'}</td>{exercise&&<td>目標：40人</td>}</tr></tfoot></table>
    {exercise&&<><div className="button-row"><button className="primary" onClick={()=>setChecked(true)}>答え合わせ</button><button className="secondary" onClick={()=>{setAnswers(starts.map(()=>''));setChecked(false);setShowSolution(false);}}>入力をリセット</button>{checked&&!allCorrect&&<button className="secondary" onClick={()=>setShowSolution(true)}>解答例を見る</button>}</div>
      <div aria-live="polite">{checked&&<ContentParagraph className={allCorrect?'reading-takeaway':'chart-note'}>{allCorrect?'8区間すべて正解！ 合計40人を、重なりなく分けられました。':`${correct.filter(Boolean).length} / 8区間が正解です。各区間の境目と、同じ年齢の人数を確かめよう。`}</ContentParagraph>}</div>
      <p className="source-note">練習の答え合わせです。正式な成績には保存されません。画面を切り替えると入力はリセットされます。</p>
    </>}
    {exercise&&showSolution&&!allCorrect&&<div className="reading-takeaway"><b>正しい度数と、区間に入る年齢</b><ul>{counts.map((n,i)=><li key={i}>{label(i)}：<b>{n}人</b>（{dataset.values.filter(v=>v>=starts[i]&&v<dataset.boundaries[i+1]).sort((a,b)=>a-b).join('、')}歳）</li>)}</ul></div>}
    {histogram&&(reveal?<AgeHistogram/>:<div className="reading-takeaway"><b>表ができたら、図と比べよう</b><p>全問正解するか「解答例を見る」を選ぶと、この40人の正しい度数のヒストグラムが表示されます。</p></div>)}
    {histogram&&reveal&&<JapanPopulation/>}
  </section>;
}
