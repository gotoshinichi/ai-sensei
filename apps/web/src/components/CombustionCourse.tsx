'use client';
import ContentParagraph, {ContentLabel} from '@/components/ContentText';


import {useEffect, useState} from 'react';
import course from '../../../../content/courses/science-grade6/science-grade6-combustion/v1/course.json';
import {ClosedJarReference,CarbonMonoxideReference,AirflowReference} from './CombustionReferences';
import CourseNavigation from './CourseNavigation';
import ScienceFurtherReading from './ScienceFurtherReading';
import TeacherChat from './TeacherChat';
import {scrollToPageTop} from '../lib/scrollToPageTop';

function Candle({closed=false, flame=1, flow=false, moving=false, label}:{closed?:boolean;flame?:number;flow?:boolean;moving?:boolean;label:string}) {
 return <svg viewBox="0 0 320 270" role="img" aria-label={label} className="combustion-jar">
  <title>{label}</title><rect x="55" y="32" width="210" height="208" rx="24" fill="#eff8fa"/>
  <path d="M80 38 V220 Q80 230 90 230 H230 Q240 230 240 220 V38" fill="none" stroke="#79a9b3" strokeWidth="5"/>
  {closed?<rect x="70" y="30" width="180" height="12" rx="5" fill="#647b83"/>:<><path d="M80 230 H107 M213 230 H240" stroke="white" strokeWidth="12"/><text x="160" y="26" textAnchor="middle" fontSize="15">上の口</text></>}
  <rect x="144" y="164" width="32" height="66" rx="5" fill="#f3cf91"/><path d="M160 164 V150" stroke="#47555b" strokeWidth="3"/>
  {flame>0&&<g style={{transformOrigin:'160px 155px',transform:`scale(${flame})`}}><g className={moving?'combustion-flame':''}><path d="M160 155 C120 144 145 111 160 91 C163 116 192 139 160 155" fill="#ee9041"/><path d="M160 153 C142 145 155 127 161 120 C164 135 177 145 160 153" fill="#ffdc78"/></g></g>}
  {flame===0&&<text x="160" y="133" textAnchor="middle" fill="#53676c" fontSize="17">火が消えた</text>}
  {flow&&<g stroke="#208a99" fill="none" strokeWidth="4" className={moving?'combustion-flow':''}><path d="M20 210 H110 L100 200 M110 210 L100 220 M210 100 V55 L200 65 M210 55 L220 65"/><text x="42" y="187" fill="#176b78" stroke="none" fontSize="14">入る</text><text x="228" y="85" fill="#176b78" stroke="none" fontSize="14">出る</text></g>}
  <text x="160" y="260" textAnchor="middle" fontSize="16" fill="#334b52">{label}</text>
 </svg>;
}

function AirDiagram({interactive=false}:{interactive?:boolean}) {
 const [selected,setSelected]=useState('all');
 const labels=['窒素 約78%','酸素 約21%','その他 約1%'];
 return <figure className="combustion-visual"><figcaption>空気100マス図 · 1マスは体積の約1%</figcaption>
 {interactive&&<label>注目する気体 <select value={selected} onChange={e=>setSelected(e.target.value)}><option value="all">すべて</option>{labels.map((v,i)=><option key={v} value={i}>{v}</option>)}</select></label>}
 <div className="combustion-air-grid" role="img" aria-label="100マスのうち窒素78マス、酸素21マス、その他1マス">{Array.from({length:100},(_,i)=>{const n=i<78?0:i<99?1:2;return <span key={i} className={`gas-${n}`} style={{opacity:selected==='all'||selected===String(n)?1:.18}}>{n===0?'窒':n===1?'酸':'他'}</span>})}</div>
 <div className="combustion-legend">{labels.map((v,i)=><span className={`gas-${i}`} key={v}>{v}</span>)}</div><p>乾いた空気のおよその割合です。二酸化炭素は「その他」の一部（約0.04%）なので、この図の1マスよりずっと少ない量です。</p></figure>;
}

function ScienceReference({unitId}:{unitId:string}) {
 const reference=course.references.find(r=>r.unitId===unitId);
 if(!reference)return null;
 return <details open className="combustion-reference"><summary><ContentLabel>{reference.title}</ContentLabel></summary><ContentParagraph>{reference.intro}</ContentParagraph>
 <figure className="combustion-visual"><figcaption><ContentLabel>{reference.flowTitle}</ContentLabel></figcaption><ol className="combustion-process">{reference.flow.map((item,i)=><li key={item}><span>{i+1}</span><ContentParagraph>{item}</ContentParagraph>{i<reference.flow.length-1&&<b aria-hidden="true">↓</b>}</li>)}</ol></figure>
 {reference.sections.map(section=><section key={section.title}><h3><ContentLabel>{section.title}</ContentLabel></h3><ContentParagraph>{section.text}</ContentParagraph></section>)}
 <div className="reading-takeaway"><ContentParagraph>{reference.reaction}</ContentParagraph><ContentParagraph>{reference.note}</ContentParagraph></div>
 <ContentParagraph className="source-note">説明の参考（英語）：{reference.sources.map((source,i)=><span key={source.url}>{i>0?' ／ ':''}<a href={source.url} target="_blank" rel="noreferrer"><ContentLabel links={false}>{source.title}</ContentLabel></a></span>)}</ContentParagraph></details>;
}

function Changes({interactive=false}:{interactive?:boolean}) {
 if(interactive)return <CombustionChangesAnimation/>;
 return <ChangesComparison/>;
}

function CombustionChangesAnimation() {
 const [progress,setProgress]=useState(0),[running,setRunning]=useState(false);
 useEffect(()=>{if(!running)return;const timer=setInterval(()=>setProgress(p=>Math.min(100,p+1)),80);return()=>clearInterval(timer)},[running]);
 useEffect(()=>{if(progress===100)setRunning(false)},[progress]);
 const change=Math.min(progress/90,1),oxygen=21-4*change,co2=.04+2.96*change,flame=Math.max(0,1-change);
 return <figure className="combustion-visual combustion-changes-animation"><figcaption>石灰水で、二酸化炭素の増加を「見える変化」に</figcaption>
 <ContentParagraph>{course.limewaterInvestigation.purpose}</ContentParagraph><p>炎と気体の割合、石灰水の濁りを一緒に見てみましょう。</p>
 <div className="combustion-pair"><div><h3>① 閉じた瓶の中で燃える</h3><Candle closed flame={flame} moving={running&&flame>0} label={change===1?'酸素が残っていても消える':'酸素を使って燃える'}/></div>
 <div><h3>② その時点の空気を調べる</h3><svg className="combustion-lime-animation" viewBox="0 0 320 270" role="img" aria-label={`石灰水：${progress===0?'ほぼ透明':change===1?'白く濁った':'少しずつ白く濁る'}`}>
 <path d="M65 125 H255 V225 H65 Z" fill="#d9eef5"/><path className="lime-cloud" d="M65 125 H255 V225 H65 Z" fill="white" opacity={change}/>
 <path d="M60 92 V220 Q60 232 72 232 H248 Q260 232 260 220 V92" stroke="#668e9f" strokeWidth="5" fill="none"/>
 <path d="M24 48 H105 V184" stroke="#6995a6" strokeWidth="10" fill="none"/><path d="M24 48 H105 V184" stroke="#eef7fa" strokeWidth="5" fill="none"/>
 <text x="165" y="45" textAnchor="middle" fontSize="16">空気を石灰水に通す</text>
 {progress>0&&progress<100&&[0,1,2].map(i=><circle key={i} cx={105+Math.sin(i*2)*10} cy={185-((progress*2+i*21)%64)} r="5" fill="white" stroke="#65a1b5"/>)}
 {Array.from({length:20},(_,i)=><circle key={i} cx={78+(i*37)%165} cy={140+(i*23)%77} r="3" fill="white" stroke="#c0cdd0" opacity={change}/>) }
 <text x="160" y="260" textAnchor="middle" fontSize="17">{progress===0?'石灰水：ほぼ透明':change===1?'石灰水：白く濁った':'白い固体の粒が増える'}</text></svg></div></div>
 <div className="button-row"><button type="button" className="primary" disabled={progress===100} onClick={()=>setRunning(!running)}>{running?'一時停止':'燃焼を再生'}</button><button type="button" className="secondary" onClick={()=>{setProgress(0);setRunning(false)}}>最初にもどす</button></div>
 <label className="combustion-time">観察の進みぐあい：{progress}%<input aria-label="燃焼と石灰水の観察の進みぐあい" type="range" min="0" max="100" value={progress} onChange={e=>{setRunning(false);setProgress(Number(e.target.value))}}/></label>
 <div className="combustion-pair">{[['酸素',oxygen,'#df8b46'],['二酸化炭素',co2,'#577bb0']].map(([name,value,color])=><div key={name}><ContentParagraph>{name}：<b>{Number(value).toFixed(2)}%</b></ContentParagraph><div className="combustion-meter" role="meter" aria-label={`${name}の割合`} aria-valuemin={0} aria-valuemax={25} aria-valuenow={Number(value)}><span style={{width:`${Number(value)/25*100}%`,background:String(color)}}/></div></div>)}</div>
 <ContentParagraph role="status">{progress===0?'燃焼開始。炎と、透明な石灰水に注目しましょう。':change<1?'酸素が減り、二酸化炭素が増えています。炎は小さくなり、石灰水は白く濁っていきます。':'火が消えました。酸素は残っています。二酸化炭素が増え、石灰水は白く濁りました。'}</ContentParagraph>
 <p className="reading-takeaway">酸素は燃焼に使われて減り、二酸化炭素ができます。石灰水は二酸化炭素と反応して白く濁るため、その増加を目に見える形で確かめられます。</p>
 <p className="source-note">燃焼と気体の検査を同期させた模式図です。右は各時点の空気を同じ量だけ採り、新しい同量の石灰水で調べた場合のイメージで、瓶と石灰水をつないだ実験装置ではありません。割合は21→17%、約0.04→3%という学習用の例。途中の値・炎・濁りは変化の向きを示し、実測の時間経過や比例関係を表しません。棒の右端はどちらも25%です。</p>
 </figure>;
}

function ChangesComparison({interactive=false}:{interactive?:boolean}) {
 const [after,setAfter]=useState(false);
 const panels=interactive?[after]:[false,true];
 return <figure className="combustion-visual"><figcaption>石灰水で、二酸化炭素の増加を「見える変化」に</figcaption><div className="reading-takeaway"><b>何を確かめたい？</b><ContentParagraph>{course.limewaterInvestigation.purpose}</ContentParagraph></div><ContentParagraph>{course.limewaterInvestigation.comparison}</ContentParagraph>{interactive&&<div className="button-row">{[false,true].map(v=><button type="button" className={after===v?'primary':'secondary'} aria-pressed={after===v} onClick={()=>setAfter(v)} key={String(v)}>{v?'燃えた後':'燃える前'}</button>)}</div>}
 <div className="combustion-pair">{panels.map(v=><div key={String(v)}><h3>{v?'燃えた後':'燃える前'}</h3><h4>① 気体の割合を測る（測定例）</h4><ContentParagraph>酸素 <b>{v?'17':'21'}%</b></ContentParagraph><div className="combustion-meter"><span style={{width:`${(v?17:21)/25*100}%`,background:'#df8b46'}}/></div><ContentParagraph>二酸化炭素 <b>{v?'3':'約0.04'}%</b></ContentParagraph><div className="combustion-meter"><span style={{width:`${(v?3:.04)/25*100}%`,background:'#577bb0'}}/></div><small>棒の右端は25%（両方同じ目盛り）</small><h4>② その空気を石灰水と反応させる</h4><div className={'combustion-beaker '+(v?'cloudy':'')} aria-label={v?'石灰水が白くにごる':'石灰水はほぼ透明'}><span>{v?'白くにごる':'ほぼ透明'}</span></div><ContentParagraph>{v?'反応で白い固体の粒ができた':'二酸化炭素は少し含まれるが、この条件ではにごりが目立たない'}</ContentParagraph></div>)}</div><div className="reading-takeaway"><b>観察から考えられること</b><ContentParagraph>{course.limewaterInvestigation.observation}</ContentParagraph><ContentParagraph>{course.limewaterInvestigation.conclusion}</ContentParagraph></div><ContentParagraph>{course.limewaterInvestigation.limit}</ContentParagraph><p className="source-note">学習用の測定例です。割合やにごり方は実験条件で変わります。石灰水の図は反応を模式的に表しています。棒は空気全体の内訳ではありません。</p></figure>;
}

function BurnLab({gasMode=false}:{gasMode?:boolean}) {
 const [condition,setCondition]=useState(gasMode?'air':'closed');
 const [time,setTime]=useState(0),[running,setRunning]=useState(false);
 useEffect(()=>{if(!running)return;const timer=setInterval(()=>setTime(t=>Math.min(100,t+5)),180);return()=>clearInterval(timer)},[running]);
 useEffect(()=>{if(time===100)setRunning(false)},[time]);
 const goesOut=condition==='closed'||condition==='nitrogen'||condition==='co2';
 const flame=time===0?1:goesOut?Math.max(0,1-time/75):condition==='oxygen'?1+time/160:1;
 const options=gasMode?[['air','空気'],['oxygen','酸素'],['nitrogen','窒素'],['co2','二酸化炭素']]:[['closed','A：ふたで閉じる'],['open','B：上下に空気の通り道']];
 return <figure className="combustion-visual"><figcaption>{gasMode?'気体を変えて、燃え方を比べよう':'空気の通り道を変えてみよう'}</figcaption><div className="button-row">{options.map(([id,label])=><button type="button" key={id} className={condition===id?'primary':'secondary'} aria-pressed={condition===id} onClick={()=>{setCondition(id);setTime(0);setRunning(false)}}>{label}</button>)}</div>
 <Candle closed={condition==='closed'} flame={flame} flow={!gasMode&&condition==='open'} moving={running} label={options.find(v=>v[0]===condition)![1]}/>
 <label className="combustion-time">観察の進みぐあい <input aria-label="観察の進みぐあい" type="range" min="0" max="100" value={time} onChange={e=>{setRunning(false);setTime(Number(e.target.value))}}/></label>
 <div className="button-row"><button type="button" className="primary" disabled={time===100} onClick={()=>setRunning(!running)}>{running?'一時停止':'観察を再生'}</button><button type="button" className="secondary" onClick={()=>{setRunning(false);setTime(0)}}>最初にもどす</button></div>
 <ContentParagraph role="status">{time===0?'燃え方を予想してから再生しましょう。':time<100?'炎の大きさと、空気の通り道に注目しましょう。':goesOut?'観察：火が消えました。':condition==='oxygen'?'観察：空気中より激しく燃えました。':'観察：燃え続けました。'}</ContentParagraph>{condition==='closed'&&time===100&&<ContentParagraph className="reading-takeaway">{course.extinctionExplanation}</ContentParagraph>}<p className="source-note">しくみを考える模式アニメーションです。実際の燃焼時間や炎の大きさを計算するものではありません。スライダーで止めて観察できます。</p></figure>;
}

function Evidence() {
 const [card,setCard]=useState(0);
 return <div className="combustion-visual"><h3>説明に使う観察カード</h3><div className="button-row">{['燃え方','気体の測定','石灰水'].map((v,i)=><button type="button" className={card===i?'primary':'secondary'} aria-pressed={card===i} onClick={()=>setCard(i)} key={v}>{v}</button>)}</div><ContentParagraph>{['閉じたびん：火が消えた。上下に通り道があるびん：燃え続けた。','測定例：酸素は21%→17%、二酸化炭素は約0.04%→3%。','同じ量の空気で比較：燃焼後の空気では石灰水が白くにごった。'][card]}</ContentParagraph>{card===0?<div className="combustion-pair"><Candle closed flame={0} label="閉じたびん"/><Candle flow label="上下に通り道"/></div>:<Changes/>}</div>;
}

function Practice({unit}:{unit:typeof course.units[number]}) {
 const [answers,setAnswers]=useState<Record<string,number>>({}),[checked,setChecked]=useState(false),[writing,setWriting]=useState(''),[example,setExample]=useState(false);
 return <section><h2>練習問題</h2>{unit.questions.map((q,i)=><fieldset className="combustion-question" key={q.id}><legend>{i+1}. <ContentLabel>{q.prompt}</ContentLabel></legend>{q.choices.map((c,j)=><label key={c}><input type="radio" name={q.id} checked={answers[q.id]===j} onChange={()=>{setAnswers(a=>({...a,[q.id]:j}));setChecked(false)}}/>{c}</label>)}{checked&&<div className="reading-takeaway" role="status"><b>{answers[q.id]===undefined?'未回答':answers[q.id]===q.answer?'正解です':'もう一度考えてみよう'}</b><ContentParagraph>正解：{q.choices[q.answer]}</ContentParagraph><ContentParagraph>{q.explanation}</ContentParagraph></div>}</fieldset>)}<div className="button-row"><button type="button" className="primary" onClick={()=>setChecked(true)}>答え合わせ</button><button type="button" className="secondary" onClick={()=>{setAnswers({});setChecked(false)}}>もう一度解く</button></div>
 {unit.id==='evidence'&&<div className="combustion-writing"><h3>最初の問いに、自分の言葉で答えよう</h3><ContentParagraph>{course.introduction.question}</ContentParagraph><label htmlFor="combustion-writing">観察した違いと、その理由を書いてください。</label><textarea id="combustion-writing" rows={5} maxLength={2000} value={writing} onChange={e=>setWriting(e.target.value)} placeholder="Aでは…。Bでは…。この違いは、酸素が…だからです。"/><p>自動採点・送信・保存はしません。観察したことと理由を分けて書けたか、例と比べましょう。</p><button type="button" className="secondary" onClick={()=>setExample(!example)}>{example?'説明例を閉じる':'説明例と見直すポイントを見る'}</button>{example&&<div className="reading-takeaway"><p>Aではしばらくすると火が消え、Bでは燃え続けました。酸素には物を燃やすはたらきがあります。Aでは酸素の一部が使われ、燃え続けられなくなりました。Bでは酸素を含む新しい空気が入ってきたので、燃え続けたと考えられます。燃えた後に二酸化炭素が増えることは、測定結果と石灰水の反応が根拠になります。</p><ul><li>観察した違いを書いた？</li><li>酸素のはたらきと空気の出入りを結び付けた？</li><li>「酸素が全部なくなった」としていない？</li></ul></div>}</div>}
 </section>;
}

export default function CombustionCourse({onBack,onSubjects}:{onBack:()=>void;onSubjects:()=>void}) {
 const [unit,setUnit]=useState(0),[step,setStep]=useState(0),[chat,setChat]=useState(false);
 const current=course.units[unit-1];
 const go=(n:number)=>{setUnit(n);setStep(0);scrollToPageTop()};
 const changeStep=(n:number)=>{setStep(n);scrollToPageTop()};
 return <div className="science-theme"><div className="curriculum-return"><button type="button" className="secondary" onClick={onSubjects}>← 科目を選ぶ</button><button type="button" className="secondary" onClick={onBack}>← 理科の単元一覧</button></div><div className="course-layout"><CourseNavigation subject="理科" title={course.title} selected={unit} onSelect={go} items={[{label:'Introduction',title:'この単元で学ぶこと'},...course.units.map((u,i)=>({label:`Unit ${i+1}`,title:u.title}))]}/><main className="curriculum-page fraction-lesson combustion-course"><ContentParagraph className="eyebrow">小学6年生 · 理科 ／ {course.domain}</ContentParagraph><h1>{unit===0?course.title:current.title}</h1><div className="goal-box"><div><small>{unit===0?'この単元の目標':`Unit ${unit} の目標`}</small><ContentParagraph>{unit===0?course.goal:current.goal}</ContentParagraph></div></div>
 {unit===0?<><section className="lesson-card"><p className="eyebrow">INTRODUCTION</p><h2>同じ火なのに、どうして？</h2><ContentParagraph>{course.introduction.question}</ContentParagraph><div className="combustion-pair"><Candle closed label="A：ふたで閉じたびん"/><Candle label="B：上下に通り道があるびん"/></div><ContentParagraph>{course.introduction.message}</ContentParagraph><ContentParagraph className="combustion-safety">{course.safety}</ContentParagraph><button type="button" className="primary" onClick={()=>go(1)}>Unit 1から学ぶ →</button></section><div className="unit-grid">{course.units.map((u,i)=><button type="button" className="unit-card" key={u.id} onClick={()=>go(i+1)}><span className="unit-number">UNIT {i+1}</span><h3><ContentLabel links={false}>{u.title}</ContentLabel></h3><ContentParagraph compact>{u.goal}</ContentParagraph><strong>学んでみる →</strong></button>)}</div></>:<><div className="steps">{['読んでみよう','より深く学ぼう','練習問題'].map((s,i)=><button type="button" className={step===i?'current':''} aria-current={step===i?'step':undefined} onClick={()=>changeStep(i)} key={s}><span>{i+1}</span>{s}</button>)}</div><section className="lesson-card" key={`${unit}:${step}`}>
 {step===0?<><h2>読んでみよう</h2>{current.text.map(p=><ContentParagraph key={p}>{p}</ContentParagraph>)}<h3>確かめてみよう</h3><ContentParagraph>{current.activity}</ContentParagraph>{unit===1?<BurnLab/>:unit===2?<AirDiagram interactive/>:unit===3?<BurnLab gasMode/>:unit===4?<Changes interactive/>:<Evidence/>}<button type="button" className="primary" onClick={()=>changeStep(1)}>より深く学ぼうへ →</button></>:step===1?<><ScienceFurtherReading reading={current.furtherReading}><ScienceReference unitId={current.id}/>{current.id==='airflow'&&<AirflowReference/>}{current.id==='oxygen'&&<><ContentParagraph className="reading-takeaway">{course.closedJarBridge}</ContentParagraph><ClosedJarReference/></>}{current.id==='changes'&&<CarbonMonoxideReference/>}</ScienceFurtherReading><div className="button-row"><button type="button" className="secondary" onClick={()=>changeStep(0)}>← 読んでみように戻る</button><button type="button" className="primary" onClick={()=>changeStep(2)}>練習問題へ →</button></div></>:<Practice unit={current}/>}
 </section><div className="button-row"><button type="button" className="secondary" onClick={()=>go(unit-1)}>← {unit===1?'Introduction':'前のUnit'}</button><button type="button" className="primary" onClick={()=>go(unit===5?0:unit+1)}>{unit===5?'単元の案内へ':'次のUnitへ →'}</button></div><ContentParagraph className="combustion-safety">{course.safety}</ContentParagraph></>}
 <p className="source-note">回答・メモは画面内だけの一時状態です。ステップやUnitを離れると消えます。履修・成績は保存しません。</p></main></div><TeacherChat open={chat} onOpen={()=>setChat(true)} onClose={()=>setChat(false)} gradeId="grade6" subjectId="science" topic="combustion" unit={unit} title={current?.title||course.title} stage={unit===0?'overview':step===0?'reading':step===1?'reference':'assessment'} values={[]} leveled={false}/></div>;
}
