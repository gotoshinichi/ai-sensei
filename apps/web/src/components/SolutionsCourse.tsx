'use client';

import {useEffect, useState} from 'react';
import course from '../../../../content/courses/science-grade6-solutions/v1/course.json';
import CourseNavigation from './CourseNavigation';
import TeacherChat from './TeacherChat';
import {DissolvedDiagram, GasThroughLiquid, MetalReaction, PHGuide} from './SolutionsDiagrams';
import {scrollToPageTop} from '../lib/scrollToPageTop';

type Unit = typeof course.units[number];

function Beaker({label,level=95,solid=false,bubbles=false,metal=0,cloudy=false}:{label:string;level?:number;solid?:boolean;bubbles?:boolean;metal?:number;cloudy?:boolean}) {
 return <svg className="solutions-beaker" viewBox="0 0 260 235" role="img" aria-label={label}>
  <title>{label}</title><path d={`M55 ${195-level} H205 V195 H55 Z`} fill={cloudy?'#f4f5f1':'#dceff5'}/>
  <path d="M50 38 V193 Q50 202 60 202 H200 Q210 202 210 193 V38" fill="none" stroke="#668e9f" strokeWidth="4"/>
  {[75,105,135,165].map(y=><path key={y} d={`M190 ${y} h20`} stroke="#91acb9" strokeWidth="2"/>)}
  {metal>0&&<rect x={130-metal/2} y="174" width={metal} height="14" rx="3" fill="#83949e" stroke="#536975"/>}
  {solid&&Array.from({length:9},(_,i)=><rect key={i} x={72+i*13} y={187-(i%2)*8} width="8" height="8" fill="#fff" stroke="#819fb0" transform={`rotate(${i%2?20:-15} ${76+i*13} 190)`}/>)}
  {bubbles&&[0,1,2,3,4].map(i=><circle key={i} cx={93+(i%3)*30} cy={165-i*22} r={4+i%3} fill="white" stroke="#69a6b9"/>)}
  <text x="130" y="226" textAnchor="middle" fontSize="15" fill="#254e62">{label}</text>
 </svg>;
}

function ProgressControls({progress,onProgress,running,onRunning}:{progress:number;onProgress:(n:number)=>void;running:boolean;onRunning:(v:boolean)=>void}) {
 return <><label className="combustion-time">観察の進みぐあい<input type="range" aria-label="観察の進みぐあい" min="0" max="100" value={progress} onChange={e=>{onRunning(false);onProgress(Number(e.target.value))}}/></label><div className="button-row"><button type="button" className="primary" disabled={progress===100} onClick={()=>onRunning(!running)}>{running?'一時停止':'観察を再生'}</button><button type="button" className="secondary" onClick={()=>{onRunning(false);onProgress(0)}}>最初にもどす</button></div><p className="source-note">観察の変化を模式的に表した図です。実際の量・速さ・時間を計算するものではありません。スライダーで止めて観察できます。</p></>;
}

function ObservationLab({mode}:{mode:'dissolved'|'gas'|'metals'}) {
 const [sample,setSample]=useState(mode==='metals'?'acid':'salt'),[progress,setProgress]=useState(0),[running,setRunning]=useState(false);
 useEffect(()=>{if(!running)return;const timer=setInterval(()=>setProgress(p=>Math.min(100,p+5)),180);return()=>clearInterval(timer)},[running]);
 useEffect(()=>{if(progress===100)setRunning(false)},[progress]);
 const choose=(v:string)=>{setSample(v);setProgress(0);setRunning(false)};
 const finished=progress===100;
 return <figure className="combustion-visual"><figcaption>{mode==='dissolved'?'水が減ると、何が残る？':mode==='gas'?'あわの正体を、石灰水で確かめる':'同じ金属・同じ観察時間で比べよう'}</figcaption>
 {mode!=='gas'&&<div className="button-row">{(mode==='dissolved'?[['salt','食塩水'],['water','蒸留水']]:[['acid','うすい塩酸'],['water','水']]).map(([id,name])=><button type="button" className={sample===id?'primary':'secondary'} aria-pressed={sample===id} key={id} onClick={()=>choose(id)}>{name}</button>)}</div>}
 {mode==='dissolved'?<><Beaker label={sample==='salt'?'食塩水':'蒸留水'} level={95*(1-progress/100)} solid={sample==='salt'&&progress>=75}/><p role="status">{finished?(sample==='salt'?'観察：水がなくなり、白い固体（食塩）が残りました。':'観察：水がなくなり、固体はほとんど残りませんでした。'):'水が蒸発した後に何が残るか、予想してから観察しましょう。'}</p></>:mode==='gas'?<><GasThroughLiquid progress={progress} running={running}/><p role="status">{finished?'観察：集めた気体によって石灰水が白くにごりました。二酸化炭素が溶けていたと考えられます。':'炭酸水から集めた気体が、管を通って石灰水の中へ進みます。'}</p><p>石灰水を使う目的は、出てきた気体が二酸化炭素か確かめることです。炭酸水そのものが白くなる図ではありません。</p></>:<>{sample==='acid'?<MetalReaction progress={progress}/>:<Beaker label="水とアルミニウム" metal={65}/>}<p role="status">{finished?(sample==='acid'?'観察：あわを出して金属が小さくなり、見えなくなりました。':'観察：同じ時間では、目立った変化は見られませんでした。'):'金属の大きさと、あわが出るかどうかに注目しましょう。'}</p><p>金属の種類・大きさ、液の量、温度をそろえた比較例です。見えなくなった後の物は、次のUnitで調べます。</p></>}
 <ProgressControls progress={progress} onProgress={setProgress} running={running} onRunning={setRunning}/></figure>;
}

function LitmusResult({sample}:{sample:typeof course.samples[number]}) {
 return <div className="solutions-litmus-result"><h3>{sample.name}</h3><div className="combustion-pair">{(['red','blue'] as const).map(color=>{const before=color==='red'?'赤':'青',after=sample[color];return <div key={color}><p>{before}いリトマス紙</p><div className="solutions-paper-pair"><span className={`solutions-paper ${color}`}>{before}</span><b>→</b><span className={`solutions-paper ${after==='赤'?'red':'blue'}`}>{after}</span></div><p>{before===after?'変化なし':`${before}から${after}に変わる`}</p></div>})}</div><p className="reading-takeaway">この観察例での分類：<strong>{sample.kind}</strong></p></div>;
}

function LitmusLab() {
 const [selected,setSelected]=useState('salt'),[shown,setShown]=useState(false);
 const sample=course.samples.find(s=>s.id===selected)!;
 return <figure className="combustion-visual"><figcaption>赤と青、両方の変化を調べる</figcaption><label>調べる液 <select value={selected} onChange={e=>{setSelected(e.target.value);setShown(false)}}>{course.samples.map(s=><option value={s.id} key={s.id}>{s.name}</option>)}</select></label><Beaker label={sample.name}/><p>赤い紙と青い紙は、それぞれ何色になるかな？</p><button type="button" className="primary" onClick={()=>setShown(true)}>リトマス紙の結果を見る</button>{shown&&<div aria-live="polite"><LitmusResult sample={sample}/></div>}<p>色は代表的な観察例です。文字でも変化を示しています。実際の濃さ・見え方は条件によって異なります。</p></figure>;
}

const properties=[{name:'見た目',original:'金属の光沢がある',result:'金属の光沢はない'},{name:'水への溶け方',original:'同じ観察時間では溶けない',result:'水に溶ける'}];
function Recovery({interactive=false}:{interactive?:boolean}) {
 const [property,setProperty]=useState(0);
 return <figure className="combustion-visual"><figcaption>取り出した固体は、もとの金属と同じ？</figcaption><div className="solutions-recovery-stages"><section><h3>① 反応前</h3><Beaker label="塩酸と金属アルミニウム" metal={65}/><p>固体の金属片がある。</p></section><section><h3>② 化学反応した後</h3><Beaker label="塩化アルミニウムを含む液"/><p>水素は外へ出た。アルミニウムの成分は水に溶けている。未反応の塩酸も残る。</p></section><section><h3>③ 別の操作：水を取り除く</h3><Beaker label="水を取り除いた後の固体" level={0} solid/><p>液に溶けていた成分から、金属とは性質の違う固体が得られる。</p></section></div><p className="reading-takeaway">②では固体のかたまりはありません。③で水を取り除いた後の固体と、①の金属の性質を比べます。</p>{interactive&&<div className="button-row">{properties.map((p,i)=><button type="button" className={property===i?'primary':'secondary'} aria-pressed={property===i} onClick={()=>setProperty(i)} key={p.name}>{p.name}を比べる</button>)}</div>}<div className="solutions-table-wrap"><table className="solutions-table"><caption>もとの金属と得られた固体の性質の比較例</caption><thead><tr><th scope="col">性質</th><th scope="col">もとの金属</th><th scope="col">取り出した固体</th></tr></thead><tbody>{(interactive?[properties[property]]:properties).map(p=><tr key={p.name}><th scope="row">{p.name}</th><td>{p.original}</td><td>{p.result}</td></tr>)}</tbody></table></div><p>この固体は、金属のアルミニウムではありません。反応でできたアルミニウムを含む別の物です。結晶に水が結び付いたり、加熱で成分が変わったりするため、純粋な無水の塩化アルミニウムとは断定しません。図の形・色は模式的なものです。</p></figure>;
}

function EvidenceLab() {
 const [sample,setSample]=useState(0),[method,setMethod]=useState<'litmus'|'other'>('litmus'),[revealed,setRevealed]=useState(false),[answerShown,setAnswerShown]=useState(false);
 const current=course.evidence[sample];
 const liquid=course.samples.find(s=>s.id===current.sampleId)!;
 return <figure className="combustion-visual solutions-evidence"><figcaption>A・B・Cの観察カード</figcaption><p>A, B, Cには、食塩水・炭酸水・石灰水のいずれかが入っています。</p><div className="button-row">{course.evidence.map((e,i)=><button type="button" className={sample===i?'primary':'secondary'} aria-pressed={sample===i} onClick={()=>{setSample(i);setRevealed(false);setAnswerShown(false)}} key={e.label}>液{e.label}</button>)}</div><label>調べる方法 <select value={method} onChange={e=>{setMethod(e.target.value as typeof method);setRevealed(false);setAnswerShown(false)}}><option value="litmus">赤・青のリトマス紙で調べる</option><option value="other">{current.methodName}</option></select></label><p><button type="button" className="primary" onClick={()=>setRevealed(true)}>観察カードを開く</button></p>
 {revealed&&<section className="solutions-observation-card"><h3>液{current.label}の観察結果</h3><p>{method==='litmus'?'赤・青のリトマス紙で調べる':current.methodName}</p>
 {method==='litmus'?<LitmusResult sample={{...liquid,name:`液${current.label}`}}/>:current.label==='A'?<div className="combustion-pair"><div><Beaker label="液A：水を蒸発させる前"/></div><div><Beaker label="液A：白い固体が残った" level={0} solid/></div></div>:<GasThroughLiquid sourceLabel={current.label==='B'?'液Bから集めた気体':'別に用意した二酸化炭素'} liquidLabel={current.label==='B'?'別の容器の石灰水':'液C'}/>}
 <div className="reading-takeaway" role="status"><b>観察した事実</b><p>{current[method]}</p><p>どの性質を示す結果かな？ 候補と照らし合わせて考えよう。</p></div><button type="button" className="secondary" onClick={()=>setAnswerShown(!answerShown)}>{answerShown?'答えを閉じる':'答えと理由を見る'}</button>
 {answerShown&&<div className="reading-takeaway solutions-evidence-answer"><h4>答え：液{current.label}は{current.answer}</h4><p>{current.litmus} この変化は{liquid.kind}を示します。</p><p>{current.other} この結果も合わせて、候補の中では{current.answer}と判断できます。</p></div>}</section>}
 </figure>;
}

function ReadingDiagram({id}:{id:string}) {
 if(id==='litmus')return <div className="solutions-table-wrap"><table className="solutions-table"><caption>リトマス紙の変化・分類と、代表的な液</caption><thead><tr><th scope="col">性質</th><th scope="col">赤い紙</th><th scope="col">青い紙</th><th scope="col">代表的な液</th></tr></thead><tbody>{[['酸性','赤のまま','赤になる'],['中性','赤のまま','青のまま'],['アルカリ性','青になる','青のまま']].map(row=><tr key={row[0]}>{row.map((v,i)=>i===0?<th scope="row" key={v}>{v}</th>:<td key={i}>{v}</td>)}<td>{course.samples.filter(s=>s.kind===row[0]).map(s=>s.name).join('、')}</td></tr>)}</tbody></table></div>;
 if(id==='new-substance')return <Recovery/>;
 if(id==='identify')return <div className="solutions-process"><span>観察した事実</span><b>→</b><span>わかる性質</span><b>→</b><span>候補と比べて説明</span></div>;
 if(id==='gas')return <figure className="combustion-visual"><figcaption>集めた気体を、石灰水の中に通す</figcaption><GasThroughLiquid/><p>管の先を出た気体は、石灰水の中をあわになって上がります。二酸化炭素と石灰水が反応すると、白い固体の粒ができ、液がにごります。</p></figure>;
 if(id==='metals')return <><figure className="combustion-visual"><figcaption>液の種類だけを変えた比較例</figcaption><div className="combustion-pair"><Beaker label="水：金属は残った" metal={65}/><Beaker label="塩酸：金属が小さくなった" metal={20} bubbles/></div><p>金属の種類・大きさ、液の量、温度、観察時間をそろえます。</p></figure><MetalReaction/></>;
 return <><DissolvedDiagram/><figure className="combustion-visual"><figcaption>次に、水を蒸発させた後を比べる</figcaption><div className="combustion-pair"><Beaker label="食塩水：固体が残る" level={0} solid/><Beaker label="蒸留水：ほぼ残らない" level={0}/></div><p>水よう液の中に広がっていた食塩は、水を蒸発させると固体として取り出せます。</p></figure></>;
}

function Practice({unit}:{unit:Unit}) {
 const [answers,setAnswers]=useState<Record<string,number>>({}),[checked,setChecked]=useState(false),[writing,setWriting]=useState(''),[example,setExample]=useState(false);
 return <><h2>練習と答え合わせ</h2>{unit.questions.map((q,i)=><fieldset className="combustion-question" key={q.id}><legend>{i+1}. {q.prompt}</legend>{q.choices.map((choice,j)=><label key={choice}><input type="radio" name={q.id} checked={answers[q.id]===j} onChange={()=>{setAnswers(a=>({...a,[q.id]:j}));setChecked(false)}}/>{choice}</label>)}{checked&&<div className="reading-takeaway" role="status"><b>{answers[q.id]===undefined?'未回答':answers[q.id]===q.answer?'正解です':'もう一度考えてみよう'}</b><p>正解：{q.choices[q.answer]}</p><p>{q.explanation}</p></div>}</fieldset>)}<div className="button-row"><button type="button" className="primary" onClick={()=>setChecked(true)}>答え合わせ</button><button type="button" className="secondary" onClick={()=>{setAnswers({});setChecked(false)}}>もう一度解く</button></div>
 {unit.id==='identify'&&<div className="combustion-writing"><h3>最初の問いに答えよう</h3><p>{course.introduction.question}</p><div className="solutions-table-wrap"><table className="solutions-table"><caption>説明に使う観察結果</caption><thead><tr><th>液</th><th>リトマス紙</th><th>ほかの観察</th></tr></thead><tbody>{course.evidence.map(e=><tr key={e.label}><th scope="row">{e.label}</th><td>{e.litmus}</td><td>{e.other}</td></tr>)}</tbody></table></div><label htmlFor="solutions-writing">{course.writing.prompt}</label><textarea id="solutions-writing" rows={5} maxLength={2000} value={writing} onChange={e=>setWriting(e.target.value)} placeholder="Aは…。観察では…だったので…。"/><p>自動採点・送信・保存はしません。説明例と自分の文章を比べましょう。</p><button type="button" className="secondary" onClick={()=>setExample(!example)}>{example?'説明例を閉じる':'説明例と見直すポイントを見る'}</button>{example&&<div className="reading-takeaway"><p>{course.writing.example}</p><ul>{course.writing.checks.map(c=><li key={c}>{c}</li>)}</ul></div>}</div>}</>;
}

export default function SolutionsCourse({onBack,onSubjects}:{onBack:()=>void;onSubjects:()=>void}) {
 const [unit,setUnit]=useState(0),[step,setStep]=useState(0),[chat,setChat]=useState(false);
 const current=course.units[unit-1];
 const go=(n:number)=>{setUnit(n);setStep(0);scrollToPageTop()};
 const changeStep=(n:number)=>{setStep(n);scrollToPageTop()};
 return <div className="science-theme"><div className="curriculum-return"><button type="button" className="secondary" onClick={onSubjects}>← 科目を選ぶ</button><button type="button" className="secondary" onClick={onBack}>← 理科の単元一覧</button></div><div className="course-layout"><CourseNavigation subject="理科" title={course.title} selected={unit} onSelect={go} items={[{label:'Introduction',title:'この単元で学ぶこと'},...course.units.map((u,i)=>({label:`Unit ${i+1}`,title:u.title}))]}/><main className="curriculum-page fraction-lesson combustion-course solutions-course"><p className="eyebrow">小学6年生 · 理科 ／ {course.domain}</p><h1>{unit===0?course.title:current.title}</h1><div className="goal-box"><div><small>{unit===0?'この単元の目標':`Unit ${unit} の目標`}</small><p>{unit===0?course.goal:current.goal}</p></div></div>
 {unit===0?<><section className="lesson-card"><p className="eyebrow">INTRODUCTION</p><h2>見た目は同じ。中身はどう違う？</h2><p>{course.introduction.question}</p><div className="solutions-intro-jars">{['A','B','C'].map(label=><Beaker key={label} label={`液${label}`}/>)}</div><p>{course.introduction.message}</p><p className="combustion-safety">{course.safety}</p><button type="button" className="primary" onClick={()=>go(1)}>Unit 1から学ぶ →</button></section><div className="unit-grid">{course.units.map((u,i)=><button type="button" className="unit-card" key={u.id} onClick={()=>go(i+1)}><span className="unit-number">UNIT {i+1}</span><h3>{u.title}</h3><p>{u.goal}</p><strong>学んでみる →</strong></button>)}</div></>:<><div className="steps">{['読んでみよう','さわってみよう','練習と答え合わせ'].map((s,i)=><button type="button" className={step===i?'current':''} aria-current={step===i?'step':undefined} onClick={()=>changeStep(i)} key={s}><span>{i+1}</span>{s}</button>)}</div><section className="lesson-card" key={`${unit}:${step}`}>
 {step===0?<><h2>読んでみよう</h2>{current.id==='dissolved'&&<div className="solutions-definition"><strong>大切な言葉：水よう液</strong><p>{course.definition}</p><p>{course.definitionNote}</p></div>}{current.text.map(p=><p key={p}>{p}</p>)}<ReadingDiagram id={current.id}/><details className="combustion-reference"><summary>{current.reference.title}</summary><p>{current.reference.text}</p>{current.reference.sections.map(section=><section key={section.title}><h3>{section.title}</h3><p>{section.text}</p></section>)}{current.id==='litmus'&&<PHGuide/>}</details><button type="button" className="primary" onClick={()=>changeStep(1)}>さわってみよう →</button></>:step===1?<><h2>予想して、観察しよう</h2><p>{current.activity}</p>{current.id==='dissolved'||current.id==='gas'||current.id==='metals'?<ObservationLab mode={current.id}/>:current.id==='litmus'?<LitmusLab/>:current.id==='new-substance'?<Recovery interactive/>:<EvidenceLab/>}<button type="button" className="primary" onClick={()=>changeStep(2)}>練習と答え合わせへ →</button></>:<Practice unit={current}/>}
 </section><div className="button-row"><button type="button" className="secondary" onClick={()=>go(unit-1)}>← {unit===1?'Introduction':'前のUnit'}</button><button type="button" className="primary" onClick={()=>go(unit===course.units.length?0:unit+1)}>{unit===course.units.length?'単元の案内へ':'次のUnitへ →'}</button></div><p className="combustion-safety">{course.safety}</p></>}
 <p className="source-note">回答・メモは画面内だけの一時状態です。ステップやUnitを離れると消えます。履修・成績は保存しません。</p><p className="source-note">教材作成の参考：{course.sources.map((s,i)=><span key={s.url}>{i?' ／ ':''}<a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></span>)}</p></main></div><TeacherChat open={chat} onOpen={()=>setChat(true)} onClose={()=>setChat(false)} gradeId="grade6" subjectId="science" topic="solutions" unit={unit} title={current?.title||course.title} stage={unit===0?'overview':step===0?'reading':step===1?'practice':'assessment'} values={[]} leveled={false}/></div>;
}
