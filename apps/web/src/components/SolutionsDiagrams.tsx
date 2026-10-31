import course from '../../../../content/courses/science-grade6-solutions/v1/course.json';

export function DissolvedDiagram() {
 return <figure className="combustion-visual solutions-dissolved"><figcaption>水よう液の中では、溶けた物が全体に広がっている</figcaption>
 <svg viewBox="0 0 460 350" role="img" aria-label="食塩水の中を拡大した模式図。溶けた食塩の成分が上・真ん中・下に同じ割合で広がっている。">
  <title>食塩水の中のイメージ</title><rect x="85" y="70" width="270" height="225" rx="8" fill="#deeff5"/>
  <path d="M80 38 V290 Q80 305 95 305 H345 Q360 305 360 290 V38" fill="none" stroke="#668e9f" strokeWidth="4"/>
  {[0,1,2].map(row=><g key={row}><text x="15" y={112+row*75} fontSize="16" fill="#254e62">{['上','真ん中','下'][row]}</text>{Array.from({length:8},(_,i)=><g key={i}><circle cx={108+(i%4)*67} cy={90+Math.floor(i/4)*32+row*75} r="7" fill="#92bfce"/><text x={128+(i%4)*67} y={97+Math.floor(i/4)*32+row*75} fontSize="17" fill={i%2?'#6c5687':'#9e601c'}>{i%2?'−':'＋'}</text></g>)}{row<2&&<path d={`M85 ${145+row*75} H355`} stroke="#9abcc9" strokeDasharray="4 5"/>}</g>)}
  <text x="220" y="335" textAnchor="middle" fontSize="17" fill="#254e62">どの高さにも、溶けた食塩の成分がある</text>
 </svg><div className="solutions-particle-key"><span>● 水分子</span><span>＋ ナトリウムイオン</span><span>− 塩化物イオン</span></div>
 <p>{course.definitionNote}</p><p className="source-note">目には見えない小さな単位を、記号で大きく表しています。実際は動いており、図のように整列していません。色・個数・大きさ・水との比率は実物どおりではありません。食塩水は、見た目には透明です。</p></figure>;
}

export function GasThroughLiquid({progress=100,running=false,sourceLabel='炭酸水から集めた気体',liquidLabel='石灰水'}:{progress?:number;running?:boolean;sourceLabel?:string;liquidLabel?:string}) {
 const cloudy=progress>=65,passing=progress>0;
 // The route ends below the liquid surface; only then do bubbles rise through the liquid.
 const path=[[240,80],[325,80],[325,205],[170,205],[170,345]];
 const lengths=[85,125,155,140];
 let distance=Math.min(1,progress/30)*505,index=0;
 while(index<3&&distance>lengths[index]){distance-=lengths[index];index++}
 const fraction=Math.min(1,distance/lengths[index]);
 const dot=[path[index][0]+(path[index+1][0]-path[index][0])*fraction,path[index][1]+(path[index+1][1]-path[index][1])*fraction];
 return <div className="solutions-gas-diagram"><svg viewBox="0 0 370 460" role="img" aria-label={`${sourceLabel}を管で${liquidLabel}の液面より下へ通す。気体はあわとなって液の中を上がる。${cloudy?'液が白くにごる。':'まだ液は透明。'}`}>
 <title>気体が管を通り、液の中をあわになって上がる</title>
 <text x="180" y="25" textAnchor="middle" fontSize="17" fill="#254e62">{sourceLabel}</text><rect x="45" y="45" width="195" height="70" rx="14" fill="#eff6f8" stroke="#668e9f" strokeWidth="3"/><text x="142" y="87" textAnchor="middle" fontSize="17" fill="#254e62">集めた気体</text>
 <path d="M100 230 V385 Q100 400 115 400 H285 Q300 400 300 385 V230" fill="none" stroke="#668e9f" strokeWidth="4"/><rect x="105" y="260" width="190" height="135" fill={cloudy?'#f5f4eb':'#dceff5'}/>
 <path d="M240 80 H325 V205 H170 V345" fill="none" stroke="#67808d" strokeWidth="12" strokeLinejoin="round"/>
 <path d="M240 80 H325 V205 H170 V345" fill="none" stroke="#e5f4f8" strokeWidth="7" strokeLinejoin="round"/>
 {passing&&<><path d="M240 80 H325 V205 H170 V345" fill="none" stroke="#16869b" strokeWidth="3" strokeDasharray="9 10" className={running?'solutions-gas-moving':''}/><circle cx={dot[0]} cy={dot[1]} r="6" fill="#137c91"/></>}
 <path d="M315 150 l10 12 10-12 M180 310 l-10 12-10-12" fill="none" stroke="#137c91" strokeWidth="3"/>
 <text x="275" y="185" fontSize="15" fill="#254e62">管を通る</text><text x="20" y="253" fontSize="15" fill="#254e62">液面 →</text>
 {progress>=30&&[0,1,2,3].map(i=><circle key={i} cx={175+(i%2)*20} cy={335-i*23-((running?progress:0)%10)} r={5+i%2} fill="white" stroke="#16869b" strokeWidth="2"/>)}
 <path d="M250 345 V285 l-8 10 M250 285 l8 10" fill="none" stroke="#16869b" strokeWidth="3"/>
 <text x="195" y="428" textAnchor="middle" fontSize="17" fill="#254e62">{liquidLabel}：{cloudy?'白くにごる':'まだ透明'}</text><text x="185" y="452" textAnchor="middle" fontSize="15" fill="#254e62">管の先から、液の中へ気体が出る</text>
 </svg><p className="source-note">気体の経路を示す模式図です。管の先は液面より下にあります。あわは気体、白いにごりは反応でできた固体の粒です。</p></div>;
}

export function MetalReaction({progress=100}:{progress?:number}) {
 return <figure className="combustion-visual solutions-reaction"><figcaption>金属が減ると、その成分はどこへ？</figcaption><div className="solutions-reaction-equation"><strong>{course.reaction.words}</strong><p>{course.reaction.explanation}</p></div>
 <svg viewBox="0 0 470 340" role="img" aria-label={`アルミニウムと塩酸の反応。金属が小さくなり、水素が気体として出て、アルミニウムの成分は塩化アルミニウムを含む水よう液の中に残る。観察の進みぐあい${progress}。`}>
 <title>気体として出る水素と、水よう液に残る成分</title>
 <rect x="70" y="130" width="260" height="160" fill="#dceff5"/><path d="M65 85 V285 Q65 300 80 300 H320 Q335 300 335 285 V85" fill="none" stroke="#668e9f" strokeWidth="4"/>
 {progress<100&&<rect x={200-65*(1-progress/100)} y="265" width={130*(1-progress/100)} height="18" rx="4" fill="#83949e" stroke="#536975"/>}
 {progress>0&&<><text x="90" y="175" fill="#95621e" fontSize="20">Al³⁺</text><text x="240" y="210" fill="#65558a" fontSize="20">Cl⁻</text><text x="120" y="235" fill="#95621e" fontSize="20">Al³⁺</text><text x="245" y="150" fill="#65558a" fontSize="20">Cl⁻</text>{[0,1,2,3].map(i=><circle key={i} cx={185+(i%2)*20} cy={245-i*45} r="8" stroke="#16869b" fill="white" strokeWidth="2"/>)}</>}
 <path d="M205 90 V45 l-8 10 M205 45 l8 10" stroke="#16869b" strokeWidth="3" fill="none"/><text x="225" y="48" fontSize="18" fill="#254e62">水素（H₂）</text><text x="225" y="74" fontSize="15" fill="#254e62">気体として外へ</text>
 <text x="200" y="326" textAnchor="middle" fontSize="17" fill="#254e62">{progress===0?'反応前：塩酸とアルミニウム片':'塩化アルミニウムを含む水よう液'}</text>
 </svg><p>液の中のAl³⁺はアルミニウムイオン、Cl⁻は塩化物イオンの記号です。水分子に囲まれて存在し、肉眼では見えません。金属の形が消えても、アルミニウムの成分は液の中にあります。</p><details><summary>参考：化学反応式</summary><p className="solutions-chemical-formula">{course.reaction.formula}</p><p>Alはアルミニウム、HClは塩酸中の塩化水素、AlCl₃は塩化アルミニウム、H₂は水素を表します。</p></details><p className="source-note">{course.reaction.note}</p></figure>;
}

export function PHGuide() {
 return <figure className="combustion-visual solutions-ph"><figcaption>約25℃でのpHと分類</figcaption><div className="solutions-ph-bands"><div><strong>酸性</strong><p>pH &lt; 7</p><small>水素イオンのほうが多い</small></div><div><strong>中性</strong><p>pH = 7</p><small>二つのイオンの濃度が等しい</small></div><div><strong>アルカリ性</strong><p>pH &gt; 7</p><small>水酸化物イオンのほうが多い</small></div></div><p>← 水素イオンが多いほど、pHは小さい</p><p className="source-note">この帯は分類の図で、リトマス紙の色見本ではありません。リトマス紙だけで正確なpHは読み取れません。</p></figure>;
}
