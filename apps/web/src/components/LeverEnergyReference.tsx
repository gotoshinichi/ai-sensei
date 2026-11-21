'use client';
import ContentParagraph, {ContentLabel} from '@/components/ContentText';

import {useState} from 'react';
import course from '../../../../content/courses/science-grade6/science-grade6-lever/v1/course.json';
const data=course.energyReference;

export function EnergyConservationLaw(){return <div className="reading-takeaway lever-energy-law"><h3><ContentLabel>{data.conservationTitle}</ContentLabel></h3><ContentParagraph><strong><ContentLabel>{data.conservationEquation}</ContentLabel></strong></ContentParagraph><ContentParagraph>{data.conservationNote}</ContentParagraph><h4>理想的なてこでの仕事の関係</h4><ContentParagraph><strong>手がした仕事 ＝ 荷物にした仕事</strong></ContentParagraph><ContentParagraph><strong><ContentLabel>{data.workEquation}</ContentLabel></strong></ContentParagraph><ContentParagraph>{data.workCondition}</ContentParagraph></div>}

function WorkDerivation(){return <section className="lever-work-derivation">
 <h3>エネルギー保存から、X × A ＝ Y × B を導こう</h3>
 <figure className="combustion-visual"><figcaption>同じ角度でも、支点から遠い点ほど大きく動く</figcaption>
 <svg viewBox="0 0 520 375" role="img" aria-label="支点からの距離XとY。左右が同じ角度Zだけ回ると、上下の移動はXかけるkとYかけるkになる。青は円弧、橙は上下の距離。">
 <path d="M80 150 H380" stroke="#9babb3" strokeWidth="5" strokeDasharray="6 5"/>
 <path d="M93.4 100 L353.2 250" stroke="#927654" strokeWidth="9"/>
 <path d="M180 150 l-18 42 h36Z" fill="#7299a6"/>
 <path d="M80 150 A100 100 0 0 1 93.4 100 M380 150 A200 200 0 0 1 353.2 250" fill="none" stroke="#358da9" strokeWidth="4"/>
 <path d="M135 150 A45 45 0 0 1 141 127.5 M225 150 A45 45 0 0 1 219 172.5" fill="none" stroke="#358da9" strokeWidth="2"/>
 <path d="M58 150 V100 l-5 8 m5-8 l5 8 M410 150 V250 l-5-8 m5 8 l5-8" fill="none" stroke="#b06f26" strokeWidth="3"/>
 <g fontSize="18" textAnchor="middle" fill="currentColor">
 <text x="90" y="55">作用点：力 A</text><text x="90" y="79">荷物が上がる</text>
 <text x="362" y="285">力点：力 B（手）</text>
 <text x="144" y="112">X</text><text x="276" y="187">Y</text>
 <text x="118" y="140">Z</text><text x="243" y="168">Z</text>
 <text x="180" y="217">支点</text>
 <text x="30" y="182">X × k</text><text x="455" y="210">Y × k</text>
 <text x="260" y="322">青：円弧に沿った移動</text>
 <text x="260" y="350">橙：上下の移動（重さの仕事に使う）</text>
 </g></svg><p className="source-note">点線は動かす前の水平な棒。Zは回転角です。図はY＝2Xの例で、左右は同じ角度だけ回ります。</p></figure>
 {data.derivation.map((s,i)=><section key={s.title}><h4><ContentLabel>{s.title}</ContentLabel></h4><ContentParagraph>{s.text}</ContentParagraph>
 {i===3&&<div className="reading-takeaway"><p>A × (X × k) ＝ B × (Y × k)</p><p>↓ 両辺を、共通の k で割る</p><ContentParagraph><strong>X × A ＝ Y × B</strong></ContentParagraph></div>}
 {i===5&&<div className="reading-takeaway"><p>(Z / 360) × 2πX × A</p><p>＝ (Z / 360) × 2πY × B</p><p>↓ 共通の (Z / 360) × 2π で割る</p><ContentParagraph><strong>X × A ＝ Y × B</strong></ContentParagraph><p>円弧に沿って力を加えるモデルでの式</p></div>}</section>)}
 </section>}

export default function LeverEnergyReference(){
 const [ratio,setRatio]=useState(3),[progress,setProgress]=useState(100);
 const angle=Math.asin(progress/400), x=150+60*ratio*Math.cos(angle), y=150+60*ratio*Math.sin(angle);
 const lx=150-60*Math.cos(angle), ly=150-60*Math.sin(angle);
 const force=6/ratio, arrowLength=force*12;
 const height=progress/1000, distance=height*ratio, work=6*height;
 return <section className="lever-energy-reference">
  <WorkDerivation/>
  <h3><ContentLabel>{data.leverTitle}</ContentLabel></h3><ContentParagraph>{data.leverText}</ContentParagraph>
  <figure className="combustion-visual lever-work"><figcaption>同じ荷物を、同じ高さまで上げる</figcaption>
   <div className="button-row">{[1,2,3].map(n=><button type="button" key={n} className={ratio===n?'primary':'secondary'} aria-pressed={ratio===n} onClick={()=>setRatio(n)}>力点までの距離：{n}倍</button>)}</div>
   <svg viewBox="0 0 440 290" role="img" aria-label={`荷物は${height.toFixed(2)}m上がり、手は${distance.toFixed(2)}m下がる。押す力は${6/ratio}N。`}>
    <path d="M150 150 l-22 50 h44Z" fill="#7299a6"/>
    <path d={`M90 150 H${150+60*ratio}`} stroke="#a3b0b6" strokeDasharray="5 4" strokeWidth="5"/>
    <path d={`M${lx} ${ly} L${x} ${y}`} stroke="#927654" strokeWidth="9"/>
    <rect x={lx-23} y={ly-47} width="46" height="42" rx="5" fill="#eac277"/>
    <text x={lx} y={ly-20} textAnchor="middle" fontSize="18">6N</text>
    <path className="lever-force-arrow" data-force={force} data-length={arrowLength} d={`M${x} ${y-20-arrowLength} v${arrowLength} l-7-10 m7 10 l7-10`} fill="none" stroke="#2e7e95" strokeWidth="4"/>
    <text x={x} y={y-32-arrowLength} textAnchor="middle" fontSize="18">押す力 {6/ratio}N</text>
    <path d={`M55 150 V${ly} M${x+28} 150 V${y}`} stroke="#b06f26" strokeWidth="4"/>
    <text x="75" y="57" textAnchor="middle" fontSize="17">荷物が上がる</text>
    <text x="75" y="80" textAnchor="middle" fontSize="17">{height.toFixed(2)}m ↑</text>
    <text x="300" y="245" textAnchor="middle" fontSize="17">手が下がる ↓ {distance.toFixed(2)}m</text>
    <text x="150" y="225" textAnchor="middle" fontSize="17">支点</text>
    <text x="220" y="278" textAnchor="middle" fontSize="16">点線：動かす前の棒</text>
   </svg>
   <label className="combustion-time">持ち上げる高さ：{height.toFixed(2)}m<input type="range" min="0" max="100" step="10" value={progress} aria-label="持ち上げる高さ" onChange={e=>setProgress(Number(e.target.value))}/></label>
   <div className="lever-calculation" role="status"><ContentParagraph>手がする仕事：{6/ratio}N × {distance.toFixed(2)}m ＝ {work.toFixed(2)}J</ContentParagraph><ContentParagraph>荷物にする仕事：6N × {height.toFixed(2)}m ＝ {work.toFixed(2)}J</ContentParagraph><strong>小さな力 × 長い移動距離 ＝ 大きな力 × 短い移動距離</strong></div>
   <ContentParagraph className="source-note">{data.leverNote}</ContentParagraph>
  </figure>
  <ContentParagraph>{data.leverRule}</ContentParagraph>
  <h3><ContentLabel>{data.realTitle}</ContentLabel></h3><ContentParagraph>{data.realText}</ContentParagraph>
  <p className="reading-takeaway">ゆっくり動かす実物では、入れた仕事 ＝ 荷物などにする仕事 ＋ 熱や音などに変わるエネルギー。</p>
  <ContentParagraph className="source-note">参考資料：{data.sources.map((s,i)=><span key={s.url}>{i?' ／ ':''}<a href={s.url} target="_blank" rel="noreferrer"><ContentLabel links={false}>{s.title}</ContentLabel></a></span>)}</ContentParagraph>
 </section>;
}
