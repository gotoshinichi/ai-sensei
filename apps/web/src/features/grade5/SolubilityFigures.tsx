'use client';
import {useId, type ReactNode} from 'react';
import MolecularFigure from './MolecularFigures';
import {dissolvedCapacity} from './scienceContent';
function Frame({title,children}:{title:string;children:ReactNode}){
 const id=useId();
 return <svg className="g5s-svg" viewBox="0 0 400 260" role="img" aria-labelledby={id}><title id={id}>{title}</title><rect x="1" y="1" width="398" height="258" rx="16" fill="#f2f8fc"/>{children}</svg>;
}
export function SolubilityGraph({material,water,temperature}:{material:string;water:number;temperature:number}){
 const pointX=temperature===20?90:310, pointY=211-dissolvedCapacity(material,water,temperature)*4;
 return <Frame title={`水${water}gのとける限度。選択中：${material==='salt'?'食塩':'ミョウバン'}、${temperature}℃、${dissolvedCapacity(material,water,temperature)}g`}>
 <text x="200" y="25" textAnchor="middle" fontSize="20">水{water} g ／ とける量の限度（g）</text>
 {[0,10,20,30,40].map(n=><g key={n}><path d={`M55 ${211-n*4}H340`} stroke="#cadce7"/><text x="45" y={216-n*4} textAnchor="end" fontSize="20">{n}</text></g>)}
 <path d="M55 45V211H340" fill="none" stroke="#627f8f" strokeWidth="2"/>
 {['salt','alum'].map(m=>{const color=m==='salt'?'#98521e':'#176a8c';return <g key={m}><path d={`M90 ${211-dissolvedCapacity(m,water,20)*4}L310 ${211-dissolvedCapacity(m,water,40)*4}`} fill="none" stroke={color} strokeWidth={m===material?4:2} strokeDasharray={m==='alum'?'7 4':undefined}/>{[20,40].map(t=><circle key={t} cx={t===20?90:310} cy={211-dissolvedCapacity(m,water,t)*4} r="4" fill={color}/>)}</g>})}
 <path d={`M${pointX} ${pointY}V211M55 ${pointY}H${pointX}`} stroke="#526e78" strokeDasharray="3 4"/>
 <circle data-selected-point="true" cx={pointX} cy={pointY} r="10" stroke="#122f42" strokeWidth="3" fill="none"/>
 <text x="90" y="233" textAnchor="middle" fontSize="20">20℃</text><text x="310" y="233" textAnchor="middle" fontSize="20">40℃</text>
 <text x="107" y="254" textAnchor="middle" fontSize="20" fill="#98521e">━ 食塩</text><text x="262" y="254" textAnchor="middle" fontSize="20" fill="#176a8c">┄ ミョウバン</text>
 </Frame>;
}
function Panel({title,children,note}:{title:string;children:ReactNode;note:string}){return <figure className="g5s-figure"><figcaption>{title}</figcaption>{children}<p className="source-note">{note}</p></figure>}
export function DissolvingDeepFigure({mode,index}:{mode:string;index:number}){
 if(mode==='mass'&&index===2)return <Panel title="混ぜた直後だけでなく、時間を置いて比べる" note="水と食用油だけの比較。油は細かな滴になっても、水よう液になったわけではありません。食塩の成分・油の滴の記号は実物の大きさではありません。"><Frame title="食塩水は均一なまま。水と油は混ぜても時間がたつと層に分かれる"><text x="105" y="28" textAnchor="middle">食塩水</text><text x="295" y="28" textAnchor="middle">水と油</text><path d="M40 65V205H170V65M230 65V205H360V65" stroke="#587888" strokeWidth="3" fill="#c5e7f0"/>{Array.from({length:12},(_,i)=><circle key={i} cx={57+i%4*31} cy={95+Math.floor(i/4)*42} r="4" fill="#ad602b"/>)}<rect x="232" y="67" width="126" height="50" fill="#efcc73"/><text x="295" y="99" textAnchor="middle">油の層</text><text x="295" y="166" textAnchor="middle">水の層</text><text x="105" y="239" textAnchor="middle" fontSize="16">一様に広がる</text><text x="295" y="239" textAnchor="middle" fontSize="16">層に分かれる</text></Frame></Panel>;
 if(mode==='limit'&&index===1)return <MolecularFigure kind="hydration"/>;
 if(mode==='limit'&&index===2)return <MolecularFigure kind="diffusion"/>;
 if(mode==='limit'&&index===3)return <MolecularFigure kind="insoluble"/>;
 if(mode==='limit'&&index===4)return <Panel title="飽和しても、離れる・戻る動きは続く" note="固体と接した飽和水よう液の模式図。同じ時間に離れる量と戻る量がつり合い、正味の量が増えません。"><Frame title="飽和では結晶から液へ離れる成分と、結晶へ戻る成分が同じ量"><rect x="25" y="58" width="350" height="148" rx="15" fill="#c5e7f0"/>{Array.from({length:12},(_,i)=><rect key={i} x={45+i%4*17} y={135+Math.floor(i/4)*17} width="16" height="16" fill="#d99a54"/>)}{Array.from({length:9},(_,i)=><circle key={i} cx={240+i%3*43} cy={85+Math.floor(i/3)*43} r="5" fill="#a35e28"/>)}<text x="200" y="30" textAnchor="middle">同じ時間のやり取り</text><text x="160" y="92" textAnchor="middle" fontSize="16">離れる →</text><text x="160" y="160" textAnchor="middle" fontSize="16">← 戻る</text><text x="80" y="231" textAnchor="middle" fontSize="16">結晶</text><text x="283" y="231" textAnchor="middle" fontSize="16">液にとけた成分</text></Frame></Panel>;
 if(mode==='limit'&&index===5)return <Panel title="同じ量でも、細かく分けると外側の面が増える" note="立方体の全６面で考えた例。水に触れる表面積は増えますが、物の体積・重さは変わりません。"><Frame title="一辺2の立方体の表面積24に対し、一辺1の立方体8個の表面積は48"><rect x="35" y="65" width="95" height="95" fill="#ebbc7c" stroke="#9b682c" strokeWidth="3"/>{Array.from({length:8},(_,i)=><rect key={i} x={240+i%2*50} y={39+Math.floor(i/2)*43} width="32" height="32" fill="#ebbc7c" stroke="#9b682c" strokeWidth="2"/>)}<text x="183" y="118" textAnchor="middle">→</text><text x="83" y="191" textAnchor="middle" fontSize="16">大きな１個</text><text x="281" y="218" textAnchor="middle" fontSize="16">小さな８個</text><text x="200" y="245" textAnchor="middle" fontSize="16">表面積の例：24 → 48（２倍）</text></Frame></Panel>;
 if(mode==='conditions'&&index===2)return <Panel title="温度を変えると、同じ量の水の限度が変わる" note="ミョウバン・水50 gの丸めた学習用モデル。速度の変化と、最後にとける量の変化を区別します。"><Frame title="ミョウバンは20℃では6g、40℃では12gまでとけるモデル"><text x="200" y="27" textAnchor="middle">ミョウバン ／ 水50 g</text>{[0,1].map(i=><g key={i}><rect x={30+i*200} y="61" width="140" height="126" rx="10" fill="#c5e7f0"/>{Array.from({length:i?12:6},(_,j)=><circle key={j} cx={50+i*200+j%3*45} cy={80+Math.floor(j/3)*27} r="5" fill="#a35e28"/>)}<text x={100+i*200} y="220" textAnchor="middle">{i?'40℃：12 g':'20℃：6 g'}</text></g>)}<text x="200" y="247" textAnchor="middle" fontSize="15">より多く液に広がる側へ、つり合いが変化</text></Frame></Panel>;
 if(mode==='recover'&&index===2)return <Panel title="固体の結晶と、とけた成分を分けて考える" note="ろ紙のすき間を大きく描いた模式図。形の違いだけで分けるのではなく、とけていない固体がすき間を通れないことを利用します。"><Frame title="ろ紙に大きな結晶が残り、水ととけた成分はすき間を通る"><text x="200" y="27" textAnchor="middle">ろ紙のすき間を拡大した模式図</text>{[25,100,175,250,325].map(x=><rect key={x} x={x} y="142" width="50" height="20" fill="#bfcfda"/>)}<path d="M80 141L107 91L137 141Z" fill="#d99a54" stroke="#a46827" strokeWidth="2"/><text x="109" y="72" textAnchor="middle" fontSize="16">固体の結晶：残る</text><text x="286" y="72" textAnchor="middle" fontSize="15">水＋とけた成分</text>{[0,1,2].map(i=><g key={i}><circle cx="241" cy={95+i*50} r="5" fill="#a35e28"/><circle cx="313" cy={100+i*50} r="4" fill="#317c9c"/></g>)}<text x="200" y="236" textAnchor="middle" fontSize="16">とけた成分も水と通り抜ける</text></Frame></Panel>;
 return null;
}
