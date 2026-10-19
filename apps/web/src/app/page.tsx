'use client';
import {useState, useEffect} from 'react';
import {ArrowRight, ArrowLeft, BookOpen, Sparkles, ChartNoAxesColumnIncreasing, Check, ChevronRight, Clock3, RotateCcw, Send, X, Menu, Lightbulb, Target, FlaskConical, PencilLine, CheckCircle2, Compass, Leaf} from 'lucide-react';
import {units} from '@/lib/course';
import TeacherChat from '@/components/TeacherChat';
import StatisticsLab, {startingValues} from '@/components/StatisticsLab';
import LessonReading from '@/components/LessonReading';
import MathCurriculum from '@/components/MathCurriculum';

type Stats = {mean:number; median:number; modes:number[];total:number;count:number};
type Grade = {correct:boolean;score:number;max_score:number;feedback:string;writing_feedback:string;writing_status:string};
const initial = [2,4,4,6,9];
async function api<T>(path:string,body:unknown):Promise<T> {
 const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const data=await r.json();
 if(!r.ok) throw new Error(typeof data.detail==='string'?data.detail:'入力内容を確認して、もう一度試してください。');
 return data;
}
const fmt=(n:number)=>Number(n.toFixed(2)).toString();

function StatisticsCourse(){
 const [view,setView]=useState<'home'|'lesson'>('home');
 const [unit,setUnit]=useState(1), [step,setStep]=useState(0),[mobile,setMobile]=useState(false);
 const [values,setValues]=useState(initial),[leveled,setLeveled]=useState(false),[stats,setStats]=useState<Stats|null>(null);
 const [statError,setStatError]=useState(''),[answer,setAnswer]=useState(''),[explanation,setExplanation]=useState('');
 const [grade,setGrade]=useState<Grade|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [complete,setComplete]=useState<number[]>([]),[chatOpen,setChatOpen]=useState(false);
 const [chatEpoch,setChatEpoch]=useState(0);
 const current=units[unit];
 useEffect(()=>{if(unit===6||unit===7)return;let active=true; setStats(null);setStatError(''); const timer=setTimeout(()=>{api<Stats>('statistics/preview',{values}).then(s=>{if(active)setStats(s)}).catch(e=>{if(active)setStatError(e.message)});},150);return()=>{active=false;clearTimeout(timer)}},[values,unit]);
 function openUnit(i:number){setUnit(i);setView('lesson');setStep(0);setMobile(false);setGrade(null);setAnswer('');setExplanation('');setError('');setValues(startingValues(i));setLeveled(false);window.scrollTo(0,0)}
 async function submit(){if(!answer.trim()||!explanation.trim()){setError('計算の答えと、考え方の両方を書いてみよう。');return}setBusy(true);setError('');try{const r=await api<Grade>('submissions',{answer:Number(answer),explanation});setGrade(r);if(r.correct)setComplete(c=>Array.from(new Set([...c,1])))}catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 async function reset(){if(!confirm('この画面の進みぐあいと会話をリセットしますか？'))return;try{await api('chat/reset',{});}catch{alert('会話をリセットできませんでした。サーバーを確認してください。');return;}setComplete([]);setChatEpoch(e=>e+1);setGrade(null);setView('home');setChatOpen(false);setValues(initial);setAnswer('');setExplanation('')}

 return <div className="app-shell">
  <aside className={'sidebar '+(mobile?'mobile-open':'')}>
   <button className="brand" onClick={()=>{setView('home');setMobile(false)}}><span className="brand-icon"><ChartNoAxesColumnIncreasing size={22}/></span><span>まなびのアトリエ<small>小さな発見、大きな一歩。</small></span></button>
   <div className="sidebar-label">MY CLASSROOM</div>
   <button className={'nav-home '+(view==='home'?'selected':'')} onClick={()=>{setView('home');setMobile(false)}}><Compass size={18}/> 学びのホーム</button>
   <div className="course-nav-title"><span>算数 · データの見方</span><span className="tiny-badge">全8ユニット</span></div>
   <nav aria-label="ユニット一覧">{units.map((u,i)=><button key={i} className={'unit-nav '+(view==='lesson'&&unit===i?'active':'')} onClick={()=>openUnit(i)}><span className={'unit-dot '+(complete.includes(i)?'done':'')}>{complete.includes(i)?<Check size={13}/>:i===0?<Leaf size={13}/>:String(i).padStart(2,'0')}</span><span>{i===0?'Introduction':`Unit ${i}`}<strong>{u.short}</strong></span>{view==='lesson'&&unit===i&&<span className="active-dot"/>}</button>)}</nav>
   <div className="sidebar-bottom"><div className="progress-label"><span>学びの進みぐあい</span><b>{complete.filter(i=>i>0).length} / 8</b></div><div className="progress-track"><span style={{width:`${complete.filter(i=>i>0).length/8*100}%`}}/></div><p>きみのペースで、少しずつ。</p><button className="reset" onClick={reset}><RotateCcw size={13}/> はじめから試す</button></div>
  </aside>
  {mobile&&<button className="scrim" aria-label="メニューを閉じる" onClick={()=>setMobile(false)}/>}
  <div className="main-shell"><header><div className="breadcrumb"><button className="icon-button mobile-toggle" aria-label="メニュー" onClick={()=>setMobile(true)}><Menu/></button><span>学びのホーム</span>{view==='lesson'&&<><ChevronRight size={14}/><b>{unit===0?'Introduction':`Unit ${unit}`}</b></>}</div><div className="header-right"><span className="demo-pill"><i/> 体験版</span><span className="avatar">き</span><span className="learner">きょうの学習者</span></div></header>
  <main>
  {view==='home'?<>
   <div className="welcome"><div><p className="eyebrow">LET’S FIND SOMETHING NEW</p><h1>「なるほど！」を、見つけよう。</h1><p>身近な数をながめると、世界がちょっとおもしろくなる。</p></div><span className="welcome-note"><Sparkles size={16}/> 今日も、ひとつの発見から。</span></div>
   <section className="hero"><div className="hero-copy"><div className="subject-pill"><BookOpen size={14}/> 算数 · 小学6年生</div><h2>きみも、<br/><span className="title-phrase">データ探偵に</span><span className="title-phrase">なろう。</span></h2><p>平均、中央値、最頻値、ヒストグラム。<br/>数にかくれたひみつを、いっしょに見つけよう。</p><div className="hero-meta"><span><BookOpen size={15}/> 8つのユニット</span><span><Clock3 size={15}/> 1回 約20分</span></div><button className="primary" onClick={()=>openUnit(0)}>学びをはじめる <ArrowRight size={17}/></button></div><div className="hero-art" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="art-star">✧</div><div className="art-chart"><div className="art-chart-label">A LITTLE DISCOVERY <span>↗</span></div><div className="art-bars">{[42,72,57,96,77].map((h,i)=><div key={i} style={{height:h,background:['#c9e4d5','#88bda3','#b2d6c1','#438c71','#9ac8ad'][i]}}/>)}</div><div className="art-axis">数をならべると、見えてくる。</div></div><div className="art-chip chip-one">平均 <b>5</b></div><div className="art-chip chip-two"><Sparkles size={17}/> なるほど！</div><div className="art-pencil"/><div className="art-dots">• • •<br/>• • •<br/>• • •</div></div></section>
   <section className="goals-row">{[{icon:Target,title:'目標が見える',text:'何ができるようになるか、はっきり。'},{icon:FlaskConical,title:'さわって、発見する',text:'数やグラフを動かしながら学ぼう。'},{icon:Sparkles,title:'ひとりで悩まなくていい',text:'分からないときは、先生に聞こう。'}].map(({icon:Icon,title,text})=><div key={title}><span className="feature-icon"><Icon size={21}/></span><div><h3>{title}</h3><p>{text}</p></div></div>)}</section>
   <div className="section-heading"><div><p className="eyebrow">YOUR LEARNING PATH</p><h2>8つの発見を、ひとつずつ。</h2></div><span>まずは平均から <ArrowRight size={14}/></span></div>
   <div className="unit-grid">{units.slice(1).map((u,index)=>{const i=index+1;return <button key={i} className={'unit-card '+(i===1?'featured':'')} onClick={()=>openUnit(i)}><div className="card-top"><span className="unit-number">UNIT {String(i).padStart(2,'0')}</span><span className={'topic-tag topic-'+Math.floor(index/2)}>{u.topic}</span></div><div className="mini-chart" aria-hidden="true">{[35,56,43,72,51].map((h,j)=><span key={j} style={{height:(h+(i*j*7)%35)*.5,opacity:.35+j*.14}}/>)}</div><h3>{u.title}</h3><p>{u.goal}</p><div className="card-footer"><span><Clock3 size={13}/>{u.time}</span><span>{complete.includes(i)?'計算クリア':i===1?'学んでみる':'教材プレビュー'} <ArrowRight size={15}/></span></div></button>})}</div>
  </>:<>
   <button className="back-link" onClick={()=>setView('home')}><ArrowLeft size={15}/> 学びのホームへ</button>
   <div className="lesson-heading"><p className="eyebrow">{unit===0?'INTRODUCTION':`UNIT ${String(unit).padStart(2,'0')}`} <span> / データ探偵になろう</span></p><h1>{current.title}</h1><p><Clock3 size={15}/>{current.time}<span className="topic-tag">{current.topic}</span>{unit>1&&<span className="preview-label">教材プレビュー</span>}</p></div>
   <div className="lesson-grid"><div className="lesson-main">
    <div className="steps">{['読んでみよう','さわってみよう','たしかめよう'].map((s,i)=><button key={s} className={step===i?'current':''} onClick={()=>{setStep(i);setError('')}}><span>{i+1}</span>{s}</button>)}</div>
    <div className="goal-box"><Target size={21}/><div><small>このユニットのゴール</small><p>{current.goal}</p></div></div>
    {step===0&&<section className="lesson-card"><span className="small-heading"><BookOpen size={17}/> READING MATERIAL</span><h2>{unit===0?'数の向こうに、発見がある。':current.short}</h2><p className="reading-text">{current.text}</p><LessonReading unit={unit}/>{!current.reading&&<><div className="reading-illustration"><div className="number-circles">{initial.map((n,i)=><span key={i}>{n}<small>こ</small></span>)}</div><span className="illustration-caption">5人が持っている、積み木の数（架空のデータ）</span></div><div className="insight"><Lightbulb size={22}/><p>{unit===0?'正解を急がなくても大丈夫。「どうして？」を大切にしよう。':'数を小さい順に並べたり、回数を数えたりしてみよう。同じデータでも、見方を変えると違う発見があるね。'}</p></div></>}<p className="source-note">読みもの：まなびのアトリエ オリジナル教材 · v1</p><button className="primary" onClick={()=>setStep(1)}>さわって、たしかめよう <ArrowRight size={17}/></button></section>}
    {step===1&&<section className="lesson-card"><span className="small-heading"><FlaskConical size={17}/> HANDS-ON LAB</span><StatisticsLab unit={unit} values={values} onValues={setValues} stats={stats} error={statError} leveled={leveled} onLevel={setLeveled}/><button className="primary" onClick={()=>setStep(2)}>たしかめ問題へ <ArrowRight size={17}/></button></section>}
    {step===2&&<section className="lesson-card"><span className="small-heading"><PencilLine size={17}/> CHECK YOUR DISCOVERY</span>{unit===6||unit===7?<><h2>表とグラフで、説明できるかな？</h2><p className="reading-text">10歳の人はどの区間に入る？ 度数の合計が40人になるのはなぜ？ 自分の言葉で説明してみよう。度数を入力する練習は「2 さわってみよう」で答え合わせできます。</p><button className="primary" onClick={()=>setStep(1)}>度数を入力する練習へ</button><p className="source-note">正式な課題の提出・成績の保存は準備中です。</p></>:unit!==1?<><h2>{unit===0?'準備はできたかな？':'このユニットの課題は準備中です'}</h2><p className="reading-text">{unit===0?'まずは平均から、データのひみつを探してみよう。':'今は教材と練習のプレビューを体験できます。提出と結果表示はUnit 1で試してみてね。'}</p><button className="primary" onClick={()=>{if(unit===0)setComplete(c=>Array.from(new Set([...c,0])));openUnit(1)}}>Unit 1へ進む <ArrowRight size={17}/></button></>:grade?<><div className={'result-icon '+(!grade.correct?'retry':'')}><CheckCircle2 size={30}/></div><h2>{grade.correct?'いいね！ 平均を求められたね。':'あと一歩。もう一度考えてみよう。'}</h2><div className="score-box"><span>計算問題</span><strong>{grade.score}<small> / {grade.max_score}点</small></strong></div><p className="reading-text">{grade.feedback}</p><div className="insight"><Lightbulb size={22}/><div><small>{grade.writing_status}</small><p>{grade.writing_feedback}</p></div></div><p className="source-note">記述評価はまだ行っていません。表示はUI確認用のコメントです。</p><div className="button-row"><button className="secondary" onClick={()=>setGrade(null)}>もう一度とく</button><button className="primary" onClick={()=>openUnit(2)}>次の発見へ <ArrowRight size={17}/></button></div></>:<><h2>ならした数を、求めてみよう。</h2><p className="reading-text">5人の積み木の数は <b>2、4、4、6、9こ</b> です。<br/>みんな同じ数に分けたとき、1人あたり何こになるかな？</p><label className="field-label" htmlFor="answer">① 平均はいくつ？ <span>計算問題 · 4点</span></label><div className="answer-input"><input id="answer" type="number" min="0" step="any" value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="答えを入力"/><span>こ</span></div><label className="field-label" htmlFor="explanation">② どうやって考えた？ <span>記述はデモ表示のみ</span></label><textarea id="explanation" maxLength={1000} value={explanation} onChange={e=>setExplanation(e.target.value)} placeholder="「まず全部を足して…」のように、自分の言葉で書いてみよう。"/><p className="input-note">短い文でも大丈夫。名前や学校名は書かないでね。</p>{error&&<p className="error" role="alert">{error}</p>}<button className="primary" disabled={busy} onClick={submit}>{busy?'たしかめています…':'答えをたしかめる'} <ArrowRight size={17}/></button></>}</section>}
   </div><aside className="lesson-aside"><div className="teacher-card"><span className="teacher-symbol"><Sparkles size={25}/></span><h3>「どうして？」を<br/>いっしょに考えよう。</h3><p>つまずいたら、少しだけヒント。<br/>きみのペースで大丈夫。</p><button className="secondary" onClick={()=>setChatOpen(true)}>先生に聞いてみる <ArrowRight size={15}/></button><small>科目全体の流れを踏まえて答えます</small></div><div className="lesson-tip"><Lightbulb size={18}/><h4>学びのコツ</h4><p>間違えても大丈夫。<br/>「なぜそうなるの？」を考えることが、発見への近道だよ。</p></div></aside></div>
  </>}
  <footer><span><Leaf size={14}/> 小さな発見を、積み重ねよう。</span><span>ローカル体験版 · 再読み込みで履歴はリセットされます</span></footer>
  </main></div>
  <TeacherChat key={chatEpoch} open={chatOpen} onOpen={()=>setChatOpen(true)} onClose={()=>setChatOpen(false)}
    unit={view==='home'?0:unit} title={current.topic}
    stage={view==='home'?'overview':step===0?'reading':step===1?'practice':'assessment'} values={values} leveled={leveled}/>

 </div>
}


export default function Home(){return <MathCurriculum statistics={<StatisticsCourse/>}/>;}
