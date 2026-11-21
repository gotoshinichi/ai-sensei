'use client';
import ContentParagraph, {ContentLabel} from '@/components/ContentText';

import {useId, useState} from 'react';
import course from '../../../../content/courses/math-grade6/math-statistics-upper-elementary/v1/course.json';

const data=course.datasets.japan_population;
const percent=(n:number,total:number)=>100*n/total;
export default function JapanPopulation(){
  const [ratio,setRatio]=useState(false);
  const id=useId();
  const display=(n:number,total:number)=>ratio?percent(n,total):n/10000;
  const maximum=ratio?20:2000;
  return <section className="population-lesson">
    <span className="small-heading">社会につながる算数</span><h2>日本の人口を、ヒストグラムで見てみよう</h2>
    <p>ここからは、練習用の町ではなく、国勢調査に基づく日本全体のデータです。50年間で、どの年齢の人が多い社会になったかな？</p>
    <div className="button-row" aria-label="人口グラフの表示"><button className={ratio?'secondary':'primary'} aria-pressed={!ratio} onClick={()=>setRatio(false)}>人数で見る</button><button className={ratio?'primary':'secondary'} aria-pressed={ratio} onClick={()=>setRatio(true)}>割合で比べる</button></div>
    <ContentParagraph>{ratio?'割合は「その区間の人数 ÷ 年齢がわかる人の合計 × 100」。人口の規模が違う年も、同じ100人に置きかえたつもりで比べられます。':'縦軸は人数（万人）。1万人は10,000人です。どちらの年も同じ目盛りで比べます。'}</ContentParagraph>
    <div className="population-charts">{data.series.map((s,j)=><figure key={s.year}>
      <figcaption><h3><ContentLabel>{s.year}</ContentLabel>年</h3><span>年齢がわかる人：約{Math.round(s.knownAgeTotal/10000).toLocaleString('ja-JP')}万人</span></figcaption>
      <div className="chart-scroll"><svg viewBox="0 0 600 310" role="img" aria-labelledby={`${id}-${j}-title ${id}-${j}-desc`}>
        <title id={`${id}-${j}-title`}>{s.year}年の日本の年齢構成、{ratio?'割合':'人数'}</title>
        <desc id={`${id}-${j}-desc`}>{s.counts.map((n,i)=>`${i*10}歳以上${(i+1)*10}歳未満：${display(n,s.knownAgeTotal).toFixed(1)}${ratio?'%':'万人'}`).join('。')}。80歳以上は図の下に別記。</desc>
        <text x="8" y="20">{ratio?'割合（%）':'人数（万人）'}</text>
        {[0,1,2,3,4].map(t=><g key={t}><line x1="55" x2="575" y1={250-t*50} y2={250-t*50} stroke="#dce5d9"/><text x="48" y={255-t*50} textAnchor="end">{t*maximum/4}</text></g>)}
        {s.counts.map((n,i)=>{const v=display(n,s.knownAgeTotal),h=v/maximum*200;return <g key={i}><rect x={55+i*65} y={250-h} width="65" height={h} fill={j?'#487f68':'#b08d50'} stroke="white" strokeWidth=".6"/><text x={87.5+i*65} y={242-h} textAnchor="middle">{ratio?v.toFixed(1):Math.round(v)}</text></g>})}
        {data.boundaries.map((b,i)=><text key={b} x={55+i*65} y="275" textAnchor="middle">{b}</text>)}
        <text x="315" y="301" textAnchor="middle">年齢（歳） →</text>
      </svg></div>
      <ContentParagraph className="population-tail"><b>80歳以上（図の外）</b>：{ratio?percent(s.over80,s.knownAgeTotal).toFixed(1)+'%':Math.round(s.over80/10000).toLocaleString('ja-JP')+'万人'}</ContentParagraph>
    </figure>)}</div>
    <p className="source-note">棒はすべて10歳幅で、左の年齢以上・右の年齢未満。「80歳以上」は上限がないので同じ幅の棒にせず、別に示しています。割合の分母には80歳以上も含みます。表示値は四捨五入しています。</p>
    <div className="reading-takeaway"><b>グラフから発見しよう</b><p>1970年と2020年では、若い年齢の棒と、60〜80歳未満の棒はどう変わったかな？ 「割合で比べる」も押してみよう。</p></div>
    <details><summary>読み取りの例を見る</summary><p>2020年は1970年より若い年齢の割合が小さく、高い年齢の割合が大きくなっています。80歳以上の人も増えています。</p>
      <ContentParagraph><b>65歳以上の割合：{data.series.map(s=>`${s.year}年 ${percent(s.over65,s.knownAgeTotal).toFixed(1)}%`).join(' → ')}</b></ContentParagraph>
      <p>このように、高齢者が人口全体に占める割合が増えることを「高齢化」といいます。65歳は棒の途中なので、この割合は元の5歳区間の表から計算しています。</p>
      <p>人口のデータは、学校や交通、医療・介護など、暮らしに必要なサービスを考える手がかりになります。ただし、この2つの図だけでは、変化の原因までは決められません。</p>
    </details>
    <details><summary>元の人数と出典を確認する</summary><table className="frequency-table"><caption>日本の人口の度数分布表（人）</caption><thead><tr><th>年齢</th>{data.series.map(s=><th key={s.year}><ContentLabel>{s.year}</ContentLabel>年</th>)}</tr></thead><tbody>{[...data.boundaries.slice(0,-1).map(n=>`${n}歳以上${n+10}歳未満`),'80歳以上'].map((label,i)=><tr key={label}><th scope="row">{label}</th>{data.series.map(s=><td key={s.year}>{(i===8?s.over80:s.counts[i]).toLocaleString('ja-JP')}</td>)}</tr>)}</tbody></table>
    <ContentParagraph>{data.description} 2020年の年齢不詳は{(data.series[1].total-data.series[1].knownAgeTotal).toLocaleString('ja-JP')}人で、図・割合から除いています。不詳を補った統計とは数値が異なります。</ContentParagraph>
    <p>出典：総務省統計局。元の5歳階級別人数を10歳幅に合算して作成。</p><ul>{data.series.map(s=><li key={s.year}><a href={s.source_url} target="_blank" rel="noreferrer">{s.year}年：<ContentLabel links={false}>{s.source_title}</ContentLabel></a></li>)}</ul></details>
  </section>;
}
