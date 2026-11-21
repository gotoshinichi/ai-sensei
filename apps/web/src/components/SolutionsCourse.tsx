'use client';
import ContentParagraph, {ContentLabel} from '@/components/ContentText';


import {useEffect, useState} from 'react';
import course from '../../../../content/courses/science-grade6/science-grade6-solutions/v1/course.json';
import ParticleGuide from './ParticleGuide';
import CourseNavigation from './CourseNavigation';
import ScienceFurtherReading from './ScienceFurtherReading';
import TeacherChat from './TeacherChat';
import {DissolvedDiagram, GasThroughLiquid, MetalReaction, PHGuide, SaltEvaporation} from './SolutionsDiagrams';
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
 const controls=<ProgressControls progress={progress} onProgress={setProgress} running={running} onRunning={setRunning}/>;
 return <figure className="combustion-visual"><figcaption>{mode==='dissolved'?'水が減ると、何が残る？':mode==='gas'?'あわの正体を、石灰水で確かめる':'同じ金属・同じ観察時間で比べよう'}</figcaption>
 {mode!=='gas'&&<div className="button-row">{(mode==='dissolved'?[['salt','食塩水'],['water','蒸留水']]:[['acid','うすい塩酸'],['water','水']]).map(([id,name])=><button type="button" className={sample===id?'primary':'secondary'} aria-pressed={sample===id} key={id} onClick={()=>choose(id)}>{name}</button>)}</div>}
 {mode==='dissolved'?<>{sample==='salt'?<SaltEvaporation progress={progress}/>:<Beaker label="蒸留水" level={95*(1-progress/100)}/>}<ContentParagraph role="status">{finished?(sample==='salt'?'観察：水がなくなり、白い固体（食塩）が残りました。':'観察：水がなくなり、固体はほとんど残りませんでした。'):'水が蒸発した後に何が残るか、予想してから観察しましょう。'}</ContentParagraph></>:mode==='gas'?<><GasThroughLiquid progress={progress} running={running}/><ContentParagraph role="status">{finished?'観察：集めた気体によって石灰水が白くにごりました。二酸化炭素が溶けていたと考えられます。':'炭酸水から集めた気体が、管を通って石灰水の中へ進みます。'}</ContentParagraph><p>石灰水を使う目的は、出てきた気体が二酸化炭素か確かめることです。炭酸水そのものが白くなる図ではありません。</p></>:<>{sample==='acid'?<MetalReaction progress={progress} controls={controls}/>:<><Beaker label="水とアルミニウム" metal={65}/>{controls}</>}<ContentParagraph role="status">{finished?(sample==='acid'?'観察：あわを出して金属が小さくなり、見えなくなりました。':'観察：同じ時間では、目立った変化は見られませんでした。'):'金属の大きさと、あわが出るかどうかに注目しましょう。'}</ContentParagraph><p>金属の種類・大きさ、液の量、温度をそろえた比較例です。アルミニウムの成分が液の中に残ることにも注目しましょう。</p></>}
 {mode!=='metals'&&controls}</figure>;
}

function LitmusResult({sample}:{sample:typeof course.samples[number]}) {
 return <div className="solutions-litmus-result"><h3><ContentLabel>{sample.name}</ContentLabel></h3><div className="combustion-pair">{(['red','blue'] as const).map(color=>{const before=color==='red'?'赤':'青',after=sample[color];return <div key={color}><ContentParagraph>{before}いリトマス紙</ContentParagraph><div className="solutions-paper-pair"><span className={`solutions-paper ${color}`}>{before}</span><b>→</b><span className={`solutions-paper ${after==='赤'?'red':'blue'}`}>{after}</span></div><ContentParagraph>{before===after?'変化なし':`${before}から${after}に変わる`}</ContentParagraph></div>})}</div><ContentParagraph className="reading-takeaway">この観察例での分類：<strong><ContentLabel>{sample.kind}</ContentLabel></strong></ContentParagraph></div>;
}

function LitmusLab() {
 const [selected,setSelected]=useState('salt'),[shown,setShown]=useState(false);
 const sample=course.samples.find(s=>s.id===selected)!;
 return <figure className="combustion-visual"><figcaption>赤と青、両方の変化を調べる</figcaption><label>調べる液 <select value={selected} onChange={e=>{setSelected(e.target.value);setShown(false)}}>{course.samples.map(s=><option value={s.id} key={s.id}>{s.name}</option>)}</select></label><Beaker label={sample.name}/><p>赤い紙と青い紙は、それぞれ何色になるかな？</p><button type="button" className="primary" onClick={()=>setShown(true)}>リトマス紙の結果を見る</button>{shown&&<div aria-live="polite"><LitmusResult sample={sample}/></div>}<p>色は代表的な観察例です。文字でも変化を示しています。実際の濃さ・見え方は条件によって異なります。</p></figure>;
}

type EvidenceMethod = keyof typeof course.evidence[number]['results'];
function EvidenceTable({seen}:{seen?:Record<string,boolean>}) {
 return <div className="solutions-table-wrap"><table className="solutions-table solutions-evidence-table"><caption>実験結果のまとめ</caption><thead><tr><th scope="col">実験</th>{course.evidence.map(e=><th scope="col" key={e.label}>液<ContentLabel>{e.label}</ContentLabel></th>)}</tr></thead><tbody>{course.evidenceMethods.map(m=><tr key={m.id}><th scope="row"><ContentLabel>{m.name}</ContentLabel></th>{course.evidence.map(e=><td key={e.label}>{!seen||seen[`${e.label}-${m.id}`]?e.results[m.id as EvidenceMethod]:'未観察'}</td>)}</tr>)}</tbody></table></div>;
}
function EvidenceLab() {
 const [seen,setSeen]=useState<Record<string,boolean>>({}),[active,setActive]=useState<Record<string,EvidenceMethod>>({}),[answerShown,setAnswerShown]=useState(false);
 const complete=Object.keys(seen).length===course.evidence.length*course.evidenceMethods.length;
 return <figure className="combustion-visual solutions-evidence"><figcaption>A・B・Cに同じ4種類の実験をしよう</figcaption><p>A, B, Cには、食塩水・炭酸水・石灰水のいずれかが入っています。</p><ContentParagraph>{course.evidenceConditions}</ContentParagraph>
 {course.evidence.map(e=>{const method=active[e.label],liquid=course.samples.find(s=>s.id===e.sampleId)!;return <section className="solutions-observation-card" key={e.label}><h3>液<ContentLabel>{e.label}</ContentLabel>の観察カード</h3><div className="button-row">{course.evidenceMethods.map(m=><button type="button" key={m.id} aria-pressed={method===m.id} className={method===m.id?'primary':'secondary'} onClick={()=>{setActive(a=>({...a,[e.label]:m.id as EvidenceMethod}));setSeen(a=>({...a,[`${e.label}-${m.id}`]:true}))}}>{m.name}{seen[`${e.label}-${m.id}`]?' ✓':''}</button>)}</div>
 {method&&<div className="solutions-evidence-result"><h4>液<ContentLabel>{e.label}</ContentLabel>：<ContentLabel>{course.evidenceMethods.find(m=>m.id===method)!.name}</ContentLabel></h4>
 {method==='litmus'?<LitmusResult sample={{...liquid,name:`液${e.label}`}}/>:method==='evaporate'?<Beaker label={`液${e.label}：水を蒸発させた後`} level={0} solid={e.label!=='B'}/>:method==='co2'?<GasThroughLiquid sourceLabel="二酸化炭素" liquidLabel={`液${e.label}`} cloudyResult={e.label==='C'}/>:e.label==='B'?<GasThroughLiquid sourceLabel="液Bから出てきた気体" liquidLabel="別の容器の石灰水"/>:<div className="combustion-pair"><Beaker label={`液${e.label}：目立つ気体は出ない`}/><Beaker label="別の石灰水：白くにごらない"/></div>}
 <ContentParagraph role="status">{e.results[method]}</ContentParagraph></div>}</section>})}
 <EvidenceTable seen={seen}/><ContentParagraph>観察済み：{Object.keys(seen).length} / 12。すべての結果を比べて、液の名前を考えましょう。</ContentParagraph><button type="button" className="secondary" disabled={!complete} onClick={()=>setAnswerShown(!answerShown)}>{answerShown?'答えを閉じる':'答えと理由を見る'}</button>
 {!complete&&<p>3つの液で4種類すべての観察をすると、答えを確認できます。</p>}
 {answerShown&&<div className="reading-takeaway solutions-evidence-answer"><h3>答えと理由</h3>{course.evidence.map(e=><section key={e.label}><h4>液<ContentLabel>{e.label}</ContentLabel>は<ContentLabel>{e.answer}</ContentLabel></h4><ContentParagraph>{e.results.litmus} {e.results.limewater} 二酸化炭素を通すと、{e.results.co2} 水を蒸発させると、{e.results.evaporate}</ContentParagraph></section>)}<p>食塩水・炭酸水・石灰水という候補と、4種類の結果を照らし合わせて判断します。</p></div>}
 </figure>;
}

function ChangeComparison({interactive=false}:{interactive?:boolean}) {
 const [selected,setSelected]=useState(0);const item=course.changeComparison[selected];
 return <div className="solutions-change-comparison">{interactive?<><div className="button-row">{course.changeComparison.map((c,i)=><button type="button" key={c.name} className={selected===i?'primary':'secondary'} aria-pressed={selected===i} onClick={()=>setSelected(i)}>{c.name}</button>)}</div><figure className="combustion-visual"><figcaption><ContentLabel>{item.name}</ContentLabel></figcaption><ol className="combustion-process"><li><span>1</span><ContentParagraph>{item.before}</ContentParagraph><b>↓</b></li><li><span>2</span><ContentParagraph>{item.inside}</ContentParagraph><b>↓</b></li><li><span>3</span><ContentParagraph>{item.after}</ContentParagraph></li></ol><ContentParagraph role="status">{item.newSubstance}</ContentParagraph></figure>{selected===0?<DissolvedDiagram/>:selected===1?<GasThroughLiquid/>:<MetalReaction/>}</>:<><div className="solutions-table-wrap"><table className="solutions-table"><caption>3つの「溶ける」を比較しよう</caption><thead><tr><th scope="col">比較する項目</th>{course.changeComparison.map(c=><th scope="col" key={c.name}><ContentLabel>{c.name}</ContentLabel></th>)}</tr></thead><tbody>{([['newSubstance','物質の変化'],['bond','粒・結びつきの変化'],['recover','取り出す・もとに戻す方法']] as const).map(([key,label])=><tr key={key}><th scope="row">{label}</th>{course.changeComparison.map(c=><td key={c.name}>{c[key]}</td>)}</tr>)}</tbody></table></div><p className="reading-takeaway">「見えなくなった」だけでは判断できません。新しい物質ができたのか、結晶の成分が分かれて広がったのかを比べましょう。</p></>}</div>;
}

function ReadingDiagram({id}:{id:string}) {
 if(id==='compare-changes')return <ChangeComparison/>;
 if(id==='litmus')return <div className="solutions-table-wrap"><table className="solutions-table"><caption>リトマス紙の変化・分類と、代表的な液</caption><thead><tr><th scope="col">性質</th><th scope="col">赤い紙</th><th scope="col">青い紙</th><th scope="col">代表的な液</th></tr></thead><tbody>{[['酸性','赤のまま','赤になる'],['中性','赤のまま','青のまま'],['アルカリ性','青になる','青のまま']].map(row=><tr key={row[0]}>{row.map((v,i)=>i===0?<th scope="row" key={v}>{v}</th>:<td key={i}>{v}</td>)}<td>{course.samples.filter(s=>s.kind===row[0]).map(s=>s.name).join('、')}</td></tr>)}</tbody></table></div>;
 if(id==='identify')return <div className="solutions-process"><span>観察した事実</span><b>→</b><span>わかる性質</span><b>→</b><span>候補と比べて説明</span></div>;
 if(id==='gas')return <figure className="combustion-visual"><figcaption>集めた気体を、石灰水の中に通す</figcaption><GasThroughLiquid/><p>管の先を出た気体は、石灰水の中をあわになって上がります。二酸化炭素と石灰水が反応すると、白い固体の粒ができ、液がにごります。</p></figure>;
 if(id==='metals')return <><figure className="combustion-visual"><figcaption>水にアルミニウムを入れた場合と、塩酸にアルミニウムを入れた場合を比べてみよう</figcaption><div className="combustion-pair"><Beaker label="水：変化なし" metal={65}/><div><Beaker label="塩酸とアルミニウム" metal={20} bubbles/><p>塩酸：金属（アルミニウム）が減り、泡が発生</p></div></div><p>アルミニウムの重さ・形、液の量、温度、観察時間をそろえます。</p></figure><MetalReaction/></>;
 return <><DissolvedDiagram/><figure className="combustion-visual"><figcaption>次に、水を蒸発させた後を比べる</figcaption><div className="combustion-pair"><Beaker label="食塩水：固体が残る" level={0} solid/><Beaker label="蒸留水：ほぼ残らない" level={0}/></div><p>水よう液の中に広がっていた食塩は、水を蒸発させると固体として取り出せます。</p></figure></>;
}

function Practice({unit}:{unit:Unit}) {
 const [answers,setAnswers]=useState<Record<string,number>>({}),[checked,setChecked]=useState(false),[writing,setWriting]=useState(''),[example,setExample]=useState(false);
 return <><h2>練習問題</h2>{unit.questions.map((q,i)=><fieldset className="combustion-question" key={q.id}><legend>{i+1}. <ContentLabel>{q.prompt}</ContentLabel></legend>{q.choices.map((choice,j)=><label key={choice}><input type="radio" name={q.id} checked={answers[q.id]===j} onChange={()=>{setAnswers(a=>({...a,[q.id]:j}));setChecked(false)}}/>{choice}</label>)}{checked&&<div className="reading-takeaway" role="status"><b>{answers[q.id]===undefined?'未回答':answers[q.id]===q.answer?'正解です':'もう一度考えてみよう'}</b><ContentParagraph>正解：{q.choices[q.answer]}</ContentParagraph><ContentParagraph>{q.explanation}</ContentParagraph></div>}</fieldset>)}<div className="button-row"><button type="button" className="primary" onClick={()=>setChecked(true)}>答え合わせ</button><button type="button" className="secondary" onClick={()=>{setAnswers({});setChecked(false)}}>もう一度解く</button></div>
 {unit.id==='identify'&&<div className="combustion-writing"><h3>最初の問いに答えよう</h3><ContentParagraph>{course.introduction.question}</ContentParagraph><EvidenceTable/><label htmlFor="solutions-writing"><ContentLabel>{course.writing.prompt}</ContentLabel></label><textarea id="solutions-writing" rows={5} maxLength={2000} value={writing} onChange={e=>setWriting(e.target.value)} placeholder="Aは…。観察では…だったので…。"/><p>自動採点・送信・保存はしません。説明例と自分の文章を比べましょう。</p><button type="button" className="secondary" onClick={()=>setExample(!example)}>{example?'説明例を閉じる':'説明例と見直すポイントを見る'}</button>{example&&<div className="reading-takeaway"><ContentParagraph>{course.writing.example}</ContentParagraph><ul>{course.writing.checks.map(c=><li key={c}><ContentLabel>{c}</ContentLabel></li>)}</ul></div>}</div>}</>;
}

export default function SolutionsCourse({onBack,onSubjects}:{onBack:()=>void;onSubjects:()=>void}) {
 const [unit,setUnit]=useState(0),[step,setStep]=useState(0),[chat,setChat]=useState(false);
 const [showParticles,setShowParticles]=useState(false);
 const current=course.units[unit-1];
 const go=(n:number)=>{if(n===course.units.length+1){setShowParticles(true)}else{setShowParticles(false);setUnit(n);setStep(0)}scrollToPageTop()};
 const openParticles=()=>{setShowParticles(true);scrollToPageTop()};
 const closeParticles=()=>{setShowParticles(false);scrollToPageTop()};
 const changeStep=(n:number)=>{setStep(n);scrollToPageTop()};
 return <div className="science-theme"><div className="curriculum-return"><button type="button" className="secondary" onClick={onSubjects}>← 科目を選ぶ</button><button type="button" className="secondary" onClick={onBack}>← 理科の単元一覧</button></div><div className="course-layout"><CourseNavigation subject="理科" title={course.title} selected={showParticles?course.units.length+1:unit} onSelect={go} items={[{label:'Introduction',title:'この単元で学ぶこと'},...course.units.map((u,i)=>({label:`Unit ${i+1}`,title:u.title})),{label:'より深く学ぼう',title:'原子・分子の世界'}]}/><main className="curriculum-page fraction-lesson combustion-course solutions-course"><ContentParagraph className="eyebrow">小学6年生 · 理科 ／ {course.domain}</ContentParagraph><h1>{showParticles?course.particleGuide.title:unit===0?course.title:current.title}</h1><div className="goal-box"><div><small>{showParticles?'より深く学ぼうの目標':unit===0?'この単元の目標':`Unit ${unit} の目標`}</small><ContentParagraph>{showParticles?course.particleGuide.goal:unit===0?course.goal:current.goal}</ContentParagraph></div></div>
 {!showParticles&&(unit===0||step===1)&&<ContentParagraph><button type="button" className="secondary" onClick={openParticles}>より深く学ぼう：原子・分子の世界を見てみる</button></ContentParagraph>}
 {showParticles?<ParticleGuide onBack={closeParticles}/>:unit===0?<><section className="lesson-card"><p className="eyebrow">INTRODUCTION</p><h2>見た目は同じ。中身はどう違う？</h2><ContentParagraph>{course.introduction.question}</ContentParagraph><div className="solutions-intro-jars">{['A','B','C'].map(label=><Beaker key={label} label={`液${label}`}/>)}</div><ContentParagraph>{course.introduction.message}</ContentParagraph><ContentParagraph className="combustion-safety">{course.safety}</ContentParagraph><button type="button" className="primary" onClick={()=>go(1)}>Unit 1から学ぶ →</button></section><div className="unit-grid">{course.units.map((u,i)=><button type="button" className="unit-card" key={u.id} onClick={()=>go(i+1)}><span className="unit-number">UNIT {i+1}</span><h3><ContentLabel links={false}>{u.title}</ContentLabel></h3><ContentParagraph compact>{u.goal}</ContentParagraph><strong>学んでみる →</strong></button>)}</div></>:<><div className="steps">{['読んでみよう','より深く学ぼう','練習問題'].map((s,i)=><button type="button" className={step===i?'current':''} aria-current={step===i?'step':undefined} onClick={()=>changeStep(i)} key={s}><span>{i+1}</span>{s}</button>)}</div><section className="lesson-card" key={`${unit}:${step}`}>
 {step===0?<><h2>読んでみよう</h2>{current.id==='dissolved'&&<div className="solutions-definition"><strong>大切な言葉：水よう液</strong><ContentParagraph>{course.definition}</ContentParagraph><ContentParagraph>{course.definitionNote}</ContentParagraph></div>}{current.text.map(p=><ContentParagraph key={p}>{p}</ContentParagraph>)}{current.id==='litmus'&&<ReadingDiagram id={current.id}/>}<h3>確かめてみよう</h3><ContentParagraph>{current.activity}</ContentParagraph>{current.id==='dissolved'||current.id==='gas'||current.id==='metals'?<ObservationLab mode={current.id}/>:current.id==='litmus'?<LitmusLab/>:current.id==='compare-changes'?<ChangeComparison interactive/>:<EvidenceLab/>}<button type="button" className="primary" onClick={()=>changeStep(1)}>より深く学ぼうへ →</button></>:step===1?<><ScienceFurtherReading reading={current.furtherReading}><details open className="combustion-reference"><summary><ContentLabel>{current.reference.title}</ContentLabel></summary><ContentParagraph>{current.reference.text}</ContentParagraph>{current.reference.sections.map(section=><section key={section.title}><h3><ContentLabel>{section.title}</ContentLabel></h3><ContentParagraph>{section.text}</ContentParagraph></section>)}{current.id==='litmus'&&<PHGuide/>}</details>{current.id==='dissolved'&&<DissolvedDiagram/>}{current.id==='compare-changes'&&<ChangeComparison/>}</ScienceFurtherReading><div className="button-row"><button type="button" className="secondary" onClick={()=>changeStep(0)}>← 読んでみように戻る</button><button type="button" className="primary" onClick={()=>changeStep(2)}>練習問題へ →</button></div></>:<Practice unit={current}/>}
 </section><div className="button-row"><button type="button" className="secondary" onClick={()=>go(unit-1)}>← {unit===1?'Introduction':'前のUnit'}</button><button type="button" className="primary" onClick={()=>go(unit===course.units.length?0:unit+1)}>{unit===course.units.length?'単元の案内へ':'次のUnitへ →'}</button></div><ContentParagraph className="combustion-safety">{course.safety}</ContentParagraph></>}
 <p className="source-note">回答・メモは画面内だけの一時状態です。ステップやUnitを離れると消えます。履修・成績は保存しません。</p><ContentParagraph className="source-note">教材作成の参考：{course.sources.map((s,i)=><span key={s.url}>{i?' ／ ':''}<a href={s.url} target="_blank" rel="noreferrer"><ContentLabel links={false}>{s.title}</ContentLabel></a></span>)}</ContentParagraph></main></div><TeacherChat open={chat} onOpen={()=>setChat(true)} onClose={()=>setChat(false)} gradeId="grade6" subjectId="science" topic="solutions" unit={unit} title={showParticles?course.particleGuide.title:current?.title||course.title} stage={showParticles?'reading':unit===0?'overview':step===0?'reading':step===1?'reference':'assessment'} values={[]} leveled={false}/></div>;
}
