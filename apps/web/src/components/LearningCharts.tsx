import ContentParagraph from '@/components/ContentText';
import {useId} from 'react';

export const names = ['A', 'B', 'C', 'D', 'E'];
export const formatNumber = (n:number) => Number(n.toFixed(2)).toString();
const colors = ['#43866c','#799f85','#a6945e','#628b9a','#9a7f9c'];
const binColors = ['#457d68','#a07839','#647caa'];
export const intervals = [0,5,10];

/** A fixed 0–12 scale keeps the original and comparison charts comparable. */
export function BlockChart({values,kind='original',mean=0,leveled=false}:{values:number[];kind?:'original'|'mean'|'median';mean?:number;leveled?:boolean}) {
  const uid=useId();
  const entries=values.map((value,index)=>({value,index}));
  if(kind==='median') entries.sort((a,b)=>a.value-b.value || a.index-b.index);
  const baseline=238, scale=15;
  const description=entries.map((e,i)=>`${names[e.index]}さん${e.value}こ${kind==='median'&&i===2?'、中央の3番目':''}`).join('。');
  return <svg className="learning-svg" viewBox="0 0 480 298" role="img" aria-labelledby={`${uid}-title ${uid}-desc`}>
    <title id={`${uid}-title`}>{kind==='original'?'もとの積み木':kind==='mean'?'平均の線と積み木の比較':'小さい順に並べた積み木'}</title>
    <desc id={`${uid}-desc`}>{description}{kind==='mean'?`。平均${formatNumber(mean)}この水平線。線より上は薄い色、足りない部分は点線。${leveled?'比較図は平均の高さにならした表示。':''}`:''}</desc>
    <text x="12" y="22" className="svg-axis-title">積み木（こ）</text>
    {[0,3,6,9,12].map(n=><g key={n}><line x1="40" x2="465" y1={baseline-n*scale} y2={baseline-n*scale} stroke="#e1e8df"/><text x="29" y={baseline-n*scale+4} textAnchor="end" className="svg-tick">{n}</text></g>)}
    {entries.map(({value,index},position)=>{
      const x=62+position*82, middle=kind==='median'&&position===2;
      const height=kind==='mean'&&leveled?mean:value;
      return <g key={index}>
        {middle&&<rect x={x-12} y="38" width="64" height="257" rx="10" fill="#fcf1d4" stroke="#c59a40" strokeWidth="2"/>}
        {Array.from({length:Math.ceil(height)},(_,k)=>{
          const h=Math.min(1,height-k), split=Math.max(0,Math.min(h,mean-k));
          return <g key={k}>
            <rect x={x} y={baseline-(k+h)*scale} width="40" height={h*scale} fill={kind==='mean'&&!leveled?'#d9e6de':middle?'#ad7923':colors[index]}/>
            {kind==='mean'&&!leveled&&split>0&&<rect x={x} y={baseline-(k+split)*scale} width="40" height={split*scale} fill={colors[index]}/>}
            <line x1={x} x2={x+40} y1={baseline-k*scale} y2={baseline-k*scale} stroke="white" strokeWidth="1"/>
          </g>;
        })}
        {kind==='mean'&&!leveled&&value<mean&&<rect x={x} y={baseline-mean*scale} width="40" height={(mean-value)*scale} fill="#f9f3e6" fillOpacity=".6" stroke="#a67c36" strokeDasharray="3 3"/>}
        {kind!=='mean'&&<text x={x+20} y={baseline-height*scale-9} textAnchor="middle" className={middle?'svg-value median-value':'svg-value'}>{value}</text>}
        <text x={x+20} y="260" textAnchor="middle" className="svg-tick">{names[index]}さん</text>
        <text x={x+20} y="282" textAnchor="middle" className={middle?'median-value':'svg-tick'}>{kind==='median'?`${position+1}番目`:kind==='mean'?leveled?`${formatNumber(mean)}こ`:Math.abs(value-mean)<1e-9?'同じ':`${value>mean?'+':'−'}${formatNumber(Math.abs(value-mean))}`:`${value}こ`}</text>
      </g>;
    })}
    {kind==='mean'&&<><line x1="40" x2="465" y1={baseline-mean*scale} y2={baseline-mean*scale} stroke="#a36d20" strokeWidth="2.5" strokeDasharray="7 4"/><text x="464" y="22" textAnchor="end" className="median-value">平均 {formatNumber(mean)}こ ┄</text></>}
  </svg>;
}

export function FrequencyView({values,showHistogram=true}:{values:number[];showHistogram?:boolean}) {
  const uid=useId();
  const counts=intervals.map(start=>values.filter(v=>v>=start&&v<start+5).length);
  return <div className="frequency-view">
    <div className="chart-heading"><span className="small-heading">GROUP THE DATA</span><h3>区間に分ける → 人数を数える</h3></div>
    <ContentParagraph>区間の幅は、どれも<b>5こ</b>。「以上」はその数をふくみ、「未満」はその数をふくみません。</ContentParagraph>
    <svg className="interval-line" viewBox="0 0 480 76" role="img" aria-label="0以上5未満、5以上10未満、10以上15未満の3つの等しい幅の区間。5は2つ目、10は3つ目に入る。">
      {intervals.map((n,i)=><g key={n}><rect x={40+i*140} y="8" width="140" height="26" fill={binColors[i]} opacity=".14"/><line x1={40+i*140} x2={180+i*140} y1="34" y2="34" stroke={binColors[i]} strokeWidth="3"/><text x={110+i*140} y="26" textAnchor="middle" className="svg-tick">幅 5こ</text></g>)}
      {[0,5,10,15].map((n,i)=><g key={n}><line x1={40+i*140} x2={40+i*140} y1="30" y2="40" stroke="#53675a"/><text x={40+i*140} y="57" textAnchor="middle" className="svg-tick">{n}</text></g>)}
    </svg>
    <div className="interval-groups">{intervals.map((start,i)=><div className="interval-group" key={start} style={{borderTopColor:binColors[i]}}><h4>{start}以上{start+5}未満</h4><ContentParagraph>{start}・{start+1}・{start+2}・{start+3}・{start+4}こ</ContentParagraph><div className="data-chips">{values.map((v,j)=>v>=start&&v<start+5?<span key={j} style={{color:binColors[i]}}>{names[j]}：{v}こ</span>:null)}{counts[i]===0&&<span className="empty-bin">該当なし</span>}</div><strong>度数 {counts[i]}人</strong></div>)}</div>
    <table className="frequency-table"><caption>度数表：積み木の数ではなく、その区間に入る「人数」を数える</caption><thead><tr><th scope="col">区間（こ）</th><th scope="col">入るデータ</th><th scope="col">度数（人）</th></tr></thead><tbody>{intervals.map((start,i)=><tr key={start}><th scope="row"><i style={{background:binColors[i]}}/>{start}以上{start+5}未満</th><td>{values.filter(v=>v>=start&&v<start+5).join('、')||'なし'}</td><td><b>{counts[i]}</b></td></tr>)}</tbody><tfoot><tr><th scope="row">合計</th><td>数え忘れはないかな？</td><td>{values.length}人</td></tr></tfoot></table>
    {showHistogram&&<div className="histogram-lesson"><h3>度数表を、ヒストグラムにしよう</h3><p>横は積み木の数の区間。縦は人数。同じ幅の区間が続くので、棒の間を空けずに描きます。</p>
      <svg className="learning-svg" viewBox="0 0 480 292" role="img" aria-labelledby={`${uid}-title ${uid}-desc`}>
        <title id={`${uid}-title`}>積み木の数のヒストグラム</title><desc id={`${uid}-desc`}>横軸：積み木の数。縦軸：度数、人数0から5。{counts.map((n,i)=>`${intervals[i]}以上${intervals[i]+5}未満は${n}人`).join('。')}</desc>
        <text x="12" y="22" className="svg-axis-title">度数（人）</text>
        {[0,1,2,3,4,5].map(n=><g key={n}><line x1="45" x2="465" y1={225-n*34} y2={225-n*34} stroke="#dde5db"/><text x="34" y={229-n*34} textAnchor="end" className="svg-tick">{n}</text></g>)}
        {counts.map((n,i)=><g key={i}><rect x={45+i*140} y={225-n*34} width="140" height={n*34} fill={binColors[i]} fillOpacity=".74"/><text x={115+i*140} y={225-n*34-9} textAnchor="middle" className="svg-value">{n}人</text></g>)}
        <line x1="45" x2="465" y1="225" y2="225" stroke="#596e5e"/>
        {[0,5,10,15].map((n,i)=><g key={n}><line x1={45+i*140} x2={45+i*140} y1="225" y2="232" stroke="#596e5e"/><text x={45+i*140} y="250" textAnchor="middle" className="svg-tick">{n}</text></g>)}
        <text x="255" y="278" textAnchor="middle" className="svg-axis-title">積み木の数（こ） →</text>
      </svg>
      <ContentParagraph className="chart-observation">いちばん高い棒の度数は <b>{Math.max(...counts)}人</b>。{intervals.filter((_,i)=>counts[i]===Math.max(...counts)).map(n=>`${n}以上${n+5}未満`).join('と')}の区間です。棒がない区間も「0人」と読みます。</ContentParagraph>
    </div>}
  </div>;
}
