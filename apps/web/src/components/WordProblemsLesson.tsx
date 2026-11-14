'use client';
import {useState} from 'react';
import course from '../../../../content/courses/math-grade6-wordproblems/v1/course.json';
import CalculationSteps from './CalculationSteps';
import AnswerChoices from './AnswerChoices';
import {FractionText,VisualBox} from './FractionVisuals';

type Problem=typeof course.units[number]['questions'][number];
export function wordProblemValue(model:Problem['model'],x:number){
 const {kind,a,b}=model;
 return kind==='add'?x+a:kind==='take'?a-x:kind==='subtract'?x-a:kind==='multiply'?a*x:kind==='divide'?x/a:kind==='remaining'?(a-x)/b:kind==='fee'?a*x+b:(x+a)*2;
}
export function WordProblemPicture({q}:{q:Problem}){
 const {kind,a,b,target}=q.model;
 const geometry=q.unit==='cm²'||q.unit==='cm';
 return <VisualBox title={geometry?'図のどの量が分からない？':'文章の量の関係を、図にしよう'}>
 {geometry?<svg viewBox="0 0 440 240" role="img" aria-label={q.unit==='cm²'?`角柱の体積${b}立方センチメートル、高さ${a}センチメートル、底面積x平方センチメートル`:`長方形の横xセンチメートル、縦${a}センチメートル`} style={{width:'100%',maxWidth:520,display:'block',margin:'auto'}}>
  {q.unit==='cm²'?<><path d="M70 75 L250 75 L310 35 L130 35 Z M250 75 L310 35 L310 155 L250 195 Z" fill="#edf2ee" stroke="#39725d" strokeWidth="2"/><path d="M70 75 L250 75 L250 195 L70 195 Z" fill="#f7faf9" stroke="#39725d" strokeWidth="2"/><path d="M70 195 L250 195 L310 155 L130 155 Z" fill="#c8e3d4" stroke="#39725d" strokeWidth="2"/><text x="100" y="125">体積 {b} cm³</text><text x="320" y="110">高さ</text><text x="320" y="138">{a} cm</text><text x="100" y="225">底面積 𝑥 cm²</text></>:<><rect x="70" y="45" width="230" height="140" fill="#e0eee7" stroke="#39725d" strokeWidth="2"/><text x="150" y="215">横 𝑥 cm</text><text x="310" y="115">縦 {a} cm</text><text x="95" y="110">{kind==='perimeter'?`周り ${b} cm`:`面積 ${b} cm²`}</text></>}
 </svg>:kind==='remaining'?<><div className="word-story-flow"><div><strong>最初は{a}{q.unit}</strong><div className="word-cakes" aria-hidden="true">{Array.from({length:10},(_,i)=><span key={i}>▰</span>)}</div><small>絵は数量の関係を示すイメージです</small></div><div><strong>取り除く：<FractionText text="x"/>{q.unit}</strong><p>残り全部をひとまとめにする</p><CalculationSteps inlineChain text={`${a} − x`}/></div><div><strong>{b}人で同じ数ずつ</strong><p>1人{target}{q.unit}</p></div></div><p>取り除いたものは配りません。残ったもの全部を人数でわります。</p></>:<div className="word-story-flow"><div><strong>分からない量</strong><p><FractionText text={`x：${q.unknown}（${q.unit}）`}/></p></div><div><strong>文章にある操作</strong><p>{kind==='add'?`${a}を足す`:kind==='subtract'?`${a}をひく`:kind==='take'?`${a}からxをひく`:kind==='multiply'?`${a}をかける`:kind==='divide'?`${a}でわる`:`${a}をかけて${b}を足す`}</p></div><div><strong>その結果は</strong><p>{target}</p><small>同じ種類の量どうしを＝で結ぶ</small></div></div>}
 <p className="source-note">図は数量の関係を示しています。実際の大きさや比率とは異なります。</p>
 </VisualBox>;
}
export function WordProblemsIntro(){return <WordProblemPicture q={course.units[2].questions[0]}/>}
function Solution({q}:{q:Problem}){return <>
 <h3>両辺に同じ操作をして解こう</h3>
 {q.steps.map((s,i)=><div className="formula-panel" key={i}><p>{i+1}. {s.instruction}</p><CalculationSteps inlineChain text={s.equation}/></div>)}
 <p><strong>答え　{q.answer}{q.unit}</strong></p>
 <h3>元の文章に戻って確かめよう</h3><p><FractionText text={`xに${q.answer}を入れて計算します。`}/></p><CalculationSteps inlineChain text={q.check}/><p>文章に書かれた結果と一致しました。{q.explanation}</p>
 </>}
export default function WordProblemsLesson({mode,interactive=false}:{mode:string;interactive?:boolean}){
 const unit=course.units[Number(mode.split('-').pop())-1];
 const [example,setExample]=useState(0),[expression,setExpression]=useState(''),[x,setX]=useState(''),[checked,setChecked]=useState(false),[solution,setSolution]=useState(false);
 const q=unit.questions[interactive?example:0];
 const value=x.trim()===''?null:Number(x);
 const valid=value!==null&&Number.isFinite(value)&&value>=0;
 const matches=valid&&Math.abs(wordProblemValue(q.model,value)-q.model.target)<1e-8;
 return <>
 {interactive&&<><h2>式を選び、文字に数を入れて確かめよう</h2><p>文章に合う式を選んでから、分からない量を予想して入力しましょう。数を変えると、左辺と右辺がつり合うかを確かめられます。</p><label>試す例題<select value={example} onChange={e=>{setExample(Number(e.target.value));setExpression('');setX('');setChecked(false);setSolution(false)}}>{unit.questions.slice(0,3).map((_,i)=><option key={i} value={i}>例題{i+1}</option>)}</select></label></>}
 <h2>{interactive?'選んだ問題':'例題を、文章の順に式にしよう'}</h2><p><FractionText text={q.prompt.replace('文章の順に数量の関係を表す式と、xの値をそれぞれ選んでください。',interactive?'文章に合う式を選び、予想したxの値を入力してください。':'文章を式にして、分からない量を求めましょう。')}/></p>
 <WordProblemPicture q={q}/>
 <h3>① 分からない量を決める</h3><p><FractionText text={`${q.unknown}をx${q.unit}とします。`}/></p>
 <h3>② 同じ量になる関係を式にする</h3><p>{q.explanation.split(' 答えは')[0]}</p>
 {interactive?<><AnswerChoices options={q.expressionOptions} answer={q.expression} value={expression} name={`word-lab-${mode}`} onChange={v=>{setExpression(v);setChecked(false);setSolution(false)}}/><label>予想した値（{q.unit}）<input type="number" min="0" step="any" value={x} onChange={e=>{setX(e.target.value);setChecked(false);setSolution(false)}}/></label><button type="button" className="primary" onClick={()=>setChecked(true)}>式と値を確かめる</button><div aria-live="polite">{checked&&<div className="reading-takeaway">{!expression||!valid?<p>式を選び、0以上の数を入力してください。</p>:expression!==q.expression?<p>まず式を見直しましょう。どの量を、どの順に足す・ひく・かける・わるのかを文章と比べてください。</p>:<><p>文章の順に合った式を選べました。</p><CalculationSteps inlineChain text={q.expression.replaceAll('x',String(value))}/><p>左辺を計算すると{Number(wordProblemValue(q.model,value!).toFixed(4))}、右辺は{q.model.target}です。</p><strong>{matches?'等しくなりました！ 元の文章の条件に合っています。':'まだ等しくありません。入力した値を変えてみましょう。'}</strong></>}</div>}</div><button type="button" className="secondary" onClick={()=>setSolution(v=>!v)}>{solution?'解き方を閉じる':'式・答え・解き方を見る'}</button>{solution&&<><CalculationSteps inlineChain text={q.expression}/><Solution q={q}/></>}</>:<><div className="formula-panel"><CalculationSteps inlineChain text={q.expression}/></div><Solution q={q}/></>}
 </>;
}
