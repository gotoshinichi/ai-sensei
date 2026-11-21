'use client';
import ContentParagraph from '@/components/ContentText';
import {useEffect,useRef,useState} from 'react';
import course from '../../../../content/courses/science-grade6/science-grade6-electricity/v1/course.json';
import {ElectricDevice,EnergyMeter,GeneratorPicture,EnergyFlow,StreetScene} from './ElectricityDiagrams';

function GenerationLab() {
 const [solar,setSolar]=useState(false),[level,setLevel]=useState(0);const active=level>0;
 return <figure className="combustion-visual electric-generation-lab"><figcaption>発電して、直接つないだ明かりをつけよう</figcaption><div className="button-row">{[false,true].map(value=><button type="button" key={String(value)} className={solar===value?'primary':'secondary'} aria-pressed={solar===value} onClick={()=>{setSolar(value);setLevel(0)}}>{value?'光電池':'手回し発電機'}</button>)}</div><div className="combustion-pair"><GeneratorPicture solar={solar} active={active} speed={level} animate/><ElectricDevice on={active} brightness={level}/></div><EnergyFlow horizontal steps={[solar?'光を受ける':'ハンドルを回す','発電して回路へ供給','明かりに変える']}/><label className="combustion-time">{solar?'光の強さ':'ハンドルを回す速さ'}：{['なし・停止','弱い・ゆっくり','中くらい','強い・速い'][level]}<input aria-label={solar?'光の強さ':'ハンドルを回す速さ'} type="range" min="0" max="3" value={level} onChange={e=>setLevel(Number(e.target.value))}/></label><div className="button-row"><button type="button" className="secondary" disabled={level===0} onClick={()=>setLevel(value=>Math.max(0,value-1))}>さげる −</button><button type="button" className="primary" disabled={level===3} onClick={()=>setLevel(value=>Math.min(3,value+1))}>あげる ＋</button></div><ContentParagraph>明かりの明るさ：{['消灯','弱い','中くらい','強い'][level]}</ContentParagraph><button type="button" className="secondary" onClick={()=>setLevel(0)}>{solar?'光をさえぎる':'回すのをやめる'}</button><ContentParagraph role="status">{active?(solar?'光を受けて発電し、明かりがついています。':'ハンドルを回して発電し、明かりがついています。'):'発電していないので、明かりは消えています。'}</ContentParagraph><p className="source-note">蓄える装置のない比較例です。光を強くする・回す速さをあげると、明かりが強くなる様子を3段階で表しています。実物の明るさは回路や道具によっても変わります。実物の回路を示す配線図ではありません。</p></figure>;
}
function StorageLab() {
 const [energy,setEnergy]=useState(0),[running,setRunning]=useState(false);
 useEffect(()=>{if(!running)return;const timer=setInterval(()=>setEnergy(e=>Math.max(0,e-4)),400);return()=>clearInterval(timer)},[running]);
 useEffect(()=>{if(energy===0)setRunning(false)},[energy]);
 return <figure className="combustion-visual"><figcaption>ためる回路から、使う回路へ切り替える</figcaption><EnergyFlow steps={running?['発電機は停止・切り離した状態','コンデンサー → LED','蓄えたエネルギーを光などへ変える']:['発電してコンデンサーへためる','ためたエネルギーを、後で使う']}/><EnergyMeter value={energy} label="コンデンサーの残量"/><ElectricDevice on={running&&energy>0}/><div className="button-row"><button type="button" className="primary" disabled={running||energy===100} onClick={()=>setEnergy(e=>Math.min(100,e+20))}>発電してためる（＋20）</button><button type="button" className="primary" disabled={energy===0} onClick={()=>setRunning(!running)}>{running?'明かりを消す':'ためた電気で点灯'}</button><button type="button" className="secondary" onClick={()=>{setRunning(false);setEnergy(0)}}>最初にもどす</button></div><ContentParagraph role="status">{running?'発電を止めても、ためた電気で明かりがついています。':energy===0?'残量は0です。発電してためましょう。':'明かりは消えています。蓄えたエネルギーが残っています。'}</ContentParagraph><ContentParagraph className="source-note">{course.models.storage} 放電しても電荷そのものが消えるわけではありません。</ContentParagraph></figure>;
}
function ConversionLab() {
 const audio=useRef<AudioContext|null>(null);
 const [audioError,setAudioError]=useState('');
 function stopBeep(){const context=audio.current;audio.current=null;if(context&&context.state!=='closed')void context.close().catch(()=>{});}
 useEffect(()=>()=>{const context=audio.current;audio.current=null;if(context&&context.state!=='closed')void context.close().catch(()=>{});},[]);
 async function beep(){
  stopBeep();setAudioError('');
  let context:AudioContext|null=null;
  try{
   context=new AudioContext();audio.current=context;
   await context.resume();
   if(audio.current!==context)return;
   const oscillator=context.createOscillator(),gain=context.createGain(),now=context.currentTime;
   oscillator.type='sine';oscillator.frequency.value=660;
   gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.08,now+.02);gain.gain.setValueAtTime(.08,now+.3);gain.gain.linearRampToValueAtTime(0,now+.4);
   oscillator.connect(gain);gain.connect(context.destination);
   oscillator.onended=()=>{if(audio.current===context)stopBeep();};
   oscillator.start(now);oscillator.stop(now+.42);
  }catch{if(audio.current===context){stopBeep();setAudioError('音を再生できませんでした。ブラウザや端末の音量設定を確認してください。');}}
 }

 const [selected,setSelected]=useState('light'),[on,setOn]=useState(false);const device=course.devices.find(d=>d.id===selected)!;
 return <figure className="combustion-visual"><figcaption>つなぐ道具で、利用するはたらきが変わる</figcaption><div className="button-row">{course.devices.map(d=><button type="button" key={d.id} aria-pressed={selected===d.id} className={selected===d.id?'primary':'secondary'} onClick={()=>{stopBeep();setAudioError('');setSelected(d.id);setOn(false)}}>{d.name}</button>)}</div><ElectricDevice kind={selected} on={on} animate/><button type="button" className="primary" onClick={()=>{if(!on&&selected==='sound')void beep();else stopBeep();setOn(!on)}}>{on?'スイッチを切る':'スイッチを入れる'}</button>{selected==='sound'&&<><p>スイッチを入れると短いビープ音が鳴ります。</p><button type="button" className="secondary" disabled={!on} onClick={()=>void beep()}>もう一度音を鳴らす</button>{audioError&&<ContentParagraph role="alert">{audioError}</ContentParagraph>}</>}<ContentParagraph role="status">{on?`電気 → ${device.output}。${device.name}が動作しています。`:'スイッチは切れています。どんなはたらきになるか予想しましょう。'}</ContentParagraph><ContentParagraph>{device.note}</ContentParagraph><ContentParagraph>身近な例：{device.example}</ContentParagraph><p className="source-note">電源からエネルギーが供給される状態を模式的に表しています。ブザーは短いビープ音と波の図で、熱は画面の記号で示します。</p></figure>;
}
function EfficiencyLab() {
 const [step,setStep]=useState(0),[running,setRunning]=useState(false);const model=course.models.comparison;
 useEffect(()=>{if(!running)return;const timer=setInterval(()=>setStep(s=>Math.min(model.steps,s+1)),500);return()=>clearInterval(timer)},[running,model.steps]);
 useEffect(()=>{if(step===model.steps)setRunning(false)},[step,model.steps]);
 const bulb=Math.max(0,model.initial-step*model.bulbUse),led=Math.max(0,model.initial-step*model.ledUse);
 return <figure className="combustion-visual"><figcaption>同程度の明るさ・同じ初期量で比較するモデル</figcaption><div className="combustion-pair">{[['豆電球',bulb],['LED',led]].map(([name,value])=><div key={name}><h3>{name}</h3><ElectricDevice on={Number(value)>0}/><EnergyMeter value={Number(value)} label={`${name}の残量`}/></div>)}</div><div className="button-row"><button type="button" className="primary" disabled={step===model.steps} onClick={()=>setRunning(!running)}>{running?'一時停止':'同時に点灯して観察'}</button><button type="button" className="secondary" onClick={()=>{setRunning(false);setStep(0)}}>最初にもどす</button></div><label className="combustion-time">観察の進みぐあい：{step}段階<input aria-label="観察の進みぐあい" type="range" min="0" max={model.steps} value={step} onChange={e=>{setRunning(false);setStep(Number(e.target.value))}}/></label><ContentParagraph role="status">{step===0?'どちらも残量100から始めます。':`豆電球の残量${bulb}、LEDの残量${led}。${bulb===0&&led>0?'このモデルではLEDのほうが長く点灯しています。':led===0?'両方とも蓄えたエネルギーを使い終えました。':'同じ経過で残量を比べましょう。'}`}</ContentParagraph><ContentParagraph>1段階に使う量：豆電球{model.bulbUse}、LED{model.ledUse}。明るさは同程度という設定です。</ContentParagraph><ContentParagraph className="source-note">{model.note} 消灯は残量0で表す簡略化で、実物の電圧低下や明るさの変化は再現していません。</ContentParagraph></figure>;
}
function shouldLight(rule:string,dark:boolean,person:boolean) {return rule==='always'||rule==='dark'&&dark||rule==='person'&&person||rule==='both'&&dark&&person}
function ControlLab({design=false}:{design?:boolean}) {
 const [rule,setRule]=useState('always'),[dark,setDark]=useState(false),[person,setPerson]=useState(false),[storage,setStorage]=useState(false);
 const requested=shouldLight(rule,dark,person),power=!design||!dark||storage,on=requested&&power;
 return <figure className="combustion-visual electric-control"><figcaption>{design?'夜にも必要なときだけ点灯できる設計を考える':'点灯ルールを組み替えて試そう'}</figcaption>{design&&<><p>光電池とLEDを使います。蓄電装置をつける場合は、昼に十分充電できたとします。</p><label><input type="checkbox" checked={storage} onChange={e=>setStorage(e.target.checked)}/> 昼の電気をためる装置をつける</label></>}
 <label className="electric-select">点灯ルール<select aria-label="点灯ルール" value={rule} onChange={e=>setRule(e.target.value)}>{course.rules.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label><div className="reading-takeaway"><strong>プログラム</strong><ContentParagraph>{course.rules.find(r=>r.id===rule)!.program}</ContentParagraph><p>この判断を繰り返す</p></div><div className="button-row"><button type="button" className={dark?'primary':'secondary'} aria-pressed={dark} onClick={()=>setDark(!dark)}>{dark?'明るい場面へ':'暗い場面へ'}</button><button type="button" className={person?'primary':'secondary'} aria-pressed={person} onClick={()=>setPerson(!person)}>{person?'人がいない場面へ':'人がいる場面へ'}</button></div><StreetScene dark={dark} person={person} on={on}/><ContentParagraph role="status">{on?'点灯しています。':requested&&!power?'点灯の命令はありますが、夜は電気の供給がなく、消灯しています。':'条件により消灯しています。'}</ContentParagraph>{design&&<ContentParagraph>電気の供給：{dark?(storage?'昼にためた蓄電装置から':'なし（光電池は暗い夜に発電できない）'):'光電池から'}</ContentParagraph>}
 <div className="solutions-table-wrap"><table className="solutions-table"><caption>今の設定を4つの場面で試した結果</caption><thead><tr><th scope="col">明るさ</th><th scope="col">人</th><th scope="col">命令</th><th scope="col">明かり</th></tr></thead><tbody>{[false,true].flatMap(d=>[false,true].map(p=>{const command=shouldLight(rule,d,p),supply=!design||!d||storage;return <tr key={`${d}-${p}`}><th scope="row">{d?'暗い':'明るい'}</th><td>{p?'いる':'いない'}</td><td>{command?'点灯':'消灯'}</td><td>{command&&supply?'つく':command?'つかない（供給なし）':'消える'}</td></tr>}))}</tbody></table></div><ContentParagraph className="source-note">{design?course.models.design:'電源は供給されている設定です。センサーからの情報を正しく受け取れるものとして比較します。'}</ContentParagraph></figure>;
}
export default function ElectricityLab({id}:{id:string}) {
 return id==='generate'?<GenerationLab/>:id==='store'?<StorageLab/>:id==='convert'?<ConversionLab/>:id==='efficient'?<EfficiencyLab/>:<ControlLab design={id==='design'}/>;
}
