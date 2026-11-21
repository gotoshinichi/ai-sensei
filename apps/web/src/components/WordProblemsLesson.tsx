'use client';
import ContentParagraph, {ContentLabel} from '@/components/ContentText';

import course from '../../../../content/courses/math-grade6/math-grade6-wordproblems/v1/course.json';
import CalculationSteps from './CalculationSteps';
import {FractionText,VisualBox} from './FractionVisuals';

type Problem=typeof course.units[number]['questions'][number];
export function wordProblemValue(model:Problem['model'],x:number){
 const {kind,a,b}=model;
 return kind==='sum-divide'?(x+a)/b:kind==='difference-times'?(x-a)*b:kind==='add'?x+a:kind==='take'?a-x:kind==='subtract'?x-a:kind==='multiply'?a*x:kind==='divide'?x/a:kind==='remaining'?(a-x)/b:kind==='fee'?a*x+b:(x+a)*2;
}
export function WordProblemPicture({q}:{q:Problem}){
 const {kind,a,b,target}=q.model;
 const geometry=q.unit==='cm²'||q.unit==='cm';
 return <VisualBox title={geometry?'図のどの量が分からない？':'文章の量の関係を、図にしよう'}>
 {geometry?<svg viewBox="0 0 440 240" role="img" aria-label={q.unit==='cm²'?`角柱の体積${b}立方センチメートル、高さ${a}センチメートル、底面積x平方センチメートル`:`長方形の横xセンチメートル、縦${a}センチメートル`} style={{width:'100%',maxWidth:520,display:'block',margin:'auto'}}>
  {q.unit==='cm²'?<><path d="M70 75 L250 75 L310 35 L130 35 Z M250 75 L310 35 L310 155 L250 195 Z" fill="#edf2ee" stroke="#39725d" strokeWidth="2"/><path d="M70 75 L250 75 L250 195 L70 195 Z" fill="#f7faf9" stroke="#39725d" strokeWidth="2"/><path d="M70 195 L250 195 L310 155 L130 155 Z" fill="#c8e3d4" stroke="#39725d" strokeWidth="2"/><text x="100" y="125">体積 {b} cm³</text><text x="320" y="110">高さ</text><text x="320" y="138">{a} cm</text><text x="100" y="225">底面積 𝑥 cm²</text></>:<><rect x="70" y="45" width="230" height="140" fill="#e0eee7" stroke="#39725d" strokeWidth="2"/><text x="150" y="215">横 𝑥 cm</text><text x="310" y="115">縦 {a} cm</text><text x="95" y="110">{kind==='perimeter'?`周り ${b} cm`:`面積 ${b} cm²`}</text></>}
 </svg>:kind==='remaining'?<><div className="word-story-flow"><div><strong>最初は{a}<ContentLabel>{q.unit}</ContentLabel></strong><div className="word-cakes" aria-hidden="true">{Array.from({length:10},(_,i)=><span key={i}>▰</span>)}</div><small>絵は数量の関係を示すイメージです</small></div><div><strong>取り除く：<FractionText text="x"/><ContentLabel>{q.unit}</ContentLabel></strong><p>残り全部をひとまとめにする</p><CalculationSteps inlineChain text={`${a} − x`}/></div><div><strong>{b}人で同じ数ずつ</strong><ContentParagraph>1人{target}{q.unit}</ContentParagraph></div></div><p>取り除いたものは配りません。残ったもの全部を人数でわります。</p></>:<div className="word-story-flow"><div><strong>分からない量</strong><ContentParagraph math>{`x：${q.unknown}（${q.unit}）`}</ContentParagraph></div><div><strong>文章にある操作</strong><ContentParagraph>{kind==='add'?`${a}を足す`:kind==='subtract'?`${a}をひく`:kind==='take'?`${a}からxをひく`:kind==='multiply'?`${a}をかける`:kind==='divide'?`${a}でわる`:`${a}をかけて${b}を足す`}</ContentParagraph></div><div><strong>その結果は</strong><ContentParagraph>{target}</ContentParagraph><small>同じ種類の量どうしを＝で結ぶ</small></div></div>}
 <p className="source-note">図は数量の関係を示しています。実際の大きさや比率とは異なります。</p>
 </VisualBox>;
}
export function WordProblemsIntro(){return <WordProblemPicture q={course.units[2].questions[0]}/>}
export function WordsToEquation({rows}:{rows:{words:string;expression:string}[]}){
 return <ol className="words-to-equation">{rows.map((row,i)=><li key={i}><ContentParagraph math>{row.words}</ContentParagraph><span aria-label="式にすると">→</span><CalculationSteps inlineChain text={row.expression}/></li>)}</ol>;
}
export default function WordProblemsLesson({mode}:{mode:string}){
 const unit=course.units[Number(mode.split('-').pop())-1];
 return <>{unit.examples.map((q,i)=><section className="word-reading-example" key={i}>
  <h2>例題 {i+1}</h2><div className="goal-box"><FractionText text={q.story}/></div>
  <h3>文章をそのまま式にしてみよう</h3>
  <ContentParagraph math>{`${q.unknown}をx${q.unit}とします。文章を短く区切り、言葉を順に式へ置きかえましょう。`}</ContentParagraph>
  {q.reciprocalNote&&<div className="reading-takeaway"><FractionText text={q.reciprocalNote}/></div>}
  <WordsToEquation rows={q.translations}/>
  <ContentParagraph><strong>これで、文章を表す式ができました。</strong>ここまでは、まだ答えを計算していません。</ContentParagraph>
  <h3>できた式を使って、答えを求めよう</h3>
  {q.steps.map((step,j)=><div className="formula-panel" key={j}><ContentParagraph math>{step.instruction}</ContentParagraph><CalculationSteps inlineChain text={step.equation}/></div>)}
  <ContentParagraph><strong>答え　<ContentLabel>{q.answer}</ContentLabel><ContentLabel>{q.unit}</ContentLabel></strong></ContentParagraph>
  <ContentParagraph math>{`xに${q.answer}を入れると、問題文のとおりになるか確かめます。`}</ContentParagraph>
  <CalculationSteps inlineChain text={q.check}/>
 </section>)}<div className="reading-takeaway">文章を式にすることと、できた式を解くことは別の段階です。まずは文章の順に式を作りましょう。</div></>;
}
