import ContentParagraph from '@/components/ContentText';
import {BlockChart, FrequencyView, names, formatNumber as fmt} from './LearningCharts';
import AgeFrequency from './AgeFrequency';

type Stats={mean:number;median:number;modes:number[];total:number;count:number};
type Props={unit:number;values:number[];onValues:(v:number[])=>void;stats:Stats|null;error:string;leveled:boolean;onLevel:(v:boolean)=>void};
export const startingValues=(unit:number)=>unit===3?[9,2,6,4,4]:[2,4,4,6,9];
export default function StatisticsLab({unit,values,onValues,stats,error,leveled,onLevel}:Props){
  if(unit===6||unit===7) return <AgeFrequency key={unit} exercise histogram={unit===7}/>;
  const meanOnly=unit===1||unit===2, medianOnly=unit===3, frequencyOnly=unit===6||unit===7;
  const sorted=values.map((value,index)=>({value,index})).sort((a,b)=>a.value-b.value||a.index-b.index);
  function change(next:number[]){onValues(next);onLevel(false);}
  const metrics=stats?meanOnly?[['平均',fmt(stats.mean)]]:medianOnly?[['中央値',fmt(stats.median)]]:unit===4?[['最頻値',stats.modes.join('・')||'なし']]:[['平均',fmt(stats.mean)],['中央値',fmt(stats.median)],['最頻値',stats.modes.join('・')||'なし']]:[];
  return <>
    <h2>{medianOnly?'順番を変えると、真ん中が見える':frequencyOnly?'どの区間に入るかな？':'数を動かすと、どう変わる？'}</h2>
    <ContentParagraph className="muted">5人の積み木を0〜12こで変えてみよう。{meanOnly?'平均の線と、それぞれの高さを比べてね。':medianOnly?'もとの並びと、小さい順の並びを比べてね。':frequencyOnly?'区間に入る人数が、表や図に反映されるよ。':'数の特徴を調べよう。'}</ContentParagraph>
    <figure className="comparison-chart"><figcaption><span>01</span><div><h3>もとの積み木</h3><p>AさんからEさんの順。1段が1こです。</p></div></figcaption><BlockChart values={values}/>
      <div className="block-controls">{values.map((v,i)=><label key={i}><span>{names[i]}さん <b>{v}こ</b></span><input aria-label={`${names[i]}さんの積み木`} type="range" min="0" max="12" step="1" value={v} onChange={e=>change(values.map((n,j)=>j===i?Number(e.target.value):n))}/></label>)}</div>
    </figure>
    <div className="lab-actions"><button className="text-button" onClick={()=>change(startingValues(unit))}>↺ もとの数に戻す</button>{frequencyOnly&&<><button className="secondary" onClick={()=>change([0,4,5,9,10])}>境目の数で試す</button><button className="secondary" onClick={()=>change([5,6,6,7,9])}>1つの区間に集める</button></>}</div>
    {error&&<ContentParagraph className="error" role="alert">{error}</ContentParagraph>}
    {!frequencyOnly&&<div className={'stat-grid '+(meanOnly||medianOnly||unit===4?'single-stat':'')} aria-live="polite">{stats?metrics.map(([label,value])=><div key={label}><span>{label}</span><strong>{value}</strong><small>こ</small></div>):<p>計算しています…</p>}</div>}
    {meanOnly&&stats&&<>
      <div className="formula-panel live-formula"><span>いまの数で計算</span><strong>（{values.join(' ＋ ')}）÷ 5</strong><ContentParagraph>＝ {fmt(stats.total)} ÷ 5 ＝ <b>{fmt(stats.mean)}こ</b></ContentParagraph><small>小数は必要に応じて小数第2位まで表示します。</small></div>
      <figure className="comparison-chart"><figcaption><span>02</span><div><h3>{leveled?'全員を平均の高さにならす':'平均の線と比べよう'}</h3><ContentParagraph>平均 {fmt(stats.mean)}この高さに、水平な線を引きました。</ContentParagraph></div></figcaption><BlockChart values={values} kind="mean" mean={stats.mean} leveled={leveled}/>
        {!leveled&&<div className="chart-legend"><span><i className="legend-excess"/>うすい積み木：平均より多い分</span><span><i className="legend-shortage"/>点線のわく：平均まで足りない分</span></div>}
        <ContentParagraph className="chart-note">{leveled?'合計は変わらず、5人が同じ高さになりました。小数になるときは、積み木を分けたと考えます。':'下の＋は平均より多い分、−は足りない分。多い分を足りない人へ分けると、みんな平均の高さになるよ。'}</ContentParagraph>
        <button className="secondary" onClick={()=>onLevel(!leveled)}>{leveled?'平均との差を見る':'同じ数にならす'}</button>
      </figure>
    </>}
    {medianOnly&&<>
      <figure className="comparison-chart"><figcaption><span>02</span><div><h3>小さい順に並べよう</h3><p>積み木の数は変えず、人の順番だけを入れ替えます。</p></div></figcaption><BlockChart values={values} kind="median"/>
        <div className="ordered-values" aria-label="小さい順のデータ">{sorted.map(({value,index},i)=><div key={index} className={i===2?'is-middle':''}><small>{i+1}番目</small><strong>{value}</strong><span>{names[index]}さん</span></div>)}</div>
        <ContentParagraph className="chart-note">左に2人、右に2人。<b>中央の3番目の値 {sorted[2].value}こ</b>が中央値です。同じ値でも、1人ずつ数えてね。</ContentParagraph>
      </figure>
      <div className="formula-panel live-formula"><span>5人のときの、真ん中の位置</span><strong>（5 ＋ 1）÷ 2 ＝ 3番目</strong><ContentParagraph>小さい順の3番目を読む → 中央値 <b>{sorted[2].value}こ</b></ContentParagraph><small>この式で求めるのは「何番目か」。中央値そのものは、並べたデータから読み取ります。</small></div>
    </>}
    {unit>=6&&<FrequencyView values={values} showHistogram={unit!==6}/>}
  </>;
}
