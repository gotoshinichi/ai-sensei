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
 const dissolved=Math.floor(progress*6/100),reacting=progress>0&&progress<100;
 return <figure className="combustion-visual solutions-reaction"><figcaption>金属片は小さくなる。でも、成分は液の中に残る</figcaption><div className="solutions-reaction-equation"><strong>{course.reaction.words}</strong><p>{course.reaction.explanation}</p></div>
 <p>アルミニウム全部と反応できるより多くの塩酸を使った例です。</p>
 <div className="combustion-pair"><div><h3>目に見える様子</h3><svg viewBox="0 0 300 290" role="img" aria-label={`金属片が小さくなる観察図。進みぐあい${progress}。液は透明。`}>
 <rect x="40" y="90" width="220" height="150" fill="#dceff5"/><path d="M35 60 V235 Q35 250 50 250 H250 Q265 250 265 235 V60" fill="none" stroke="#668e9f" strokeWidth="4"/>
 {progress<100&&<rect x={150-60*(1-progress/100)} y="220" width={120*(1-progress/100)} height="16" rx="3" fill="#83949e"/>}
 {reacting&&<g className="solutions-hydrogen">{[0,1,2,3].map(i=><circle key={i} cx={135+i%2*25} cy={200-i*44} r="6" fill="white" stroke="#16869b" strokeWidth="2"/>)}<text x="150" y="25" textAnchor="middle" fontSize="17" fill="#254e62">水素のあわが外へ ↑</text></g>}
 <text x="150" y="278" textAnchor="middle" fontSize="16" fill="#254e62">{progress===0?'反応前：塩酸と金属片':progress===100?'反応後：金属片は見えない':'反応中：金属片が小さくなる'}</text></svg><p>液は透明です。溶けた成分は肉眼では見えません。</p></div>
 <div><h3>成分を拡大したイメージ</h3><svg viewBox="0 0 300 290" role="img" aria-label={`アルミニウムを表す6個の記号のうち${dissolved}個が液中のイオン、${6-dissolved}個が金属。成分は消えない。`}>
 <rect x="20" y="45" width="260" height="205" rx="12" fill="#e4f2f7" stroke="#668e9f" strokeDasharray="5 5"/>
 {Array.from({length:6},(_,i)=>{const ion=i<dissolved,x=ion?65+(i%3)*85:100+(i%3)*50,y=ion?95+Math.floor(i/3)*70:205+Math.floor(i/3)*23;return <g key={i} className={ion?'solutions-al-ion':'solutions-al-metal'}><circle cx={x} cy={y} r={ion?24:11} fill={ion?'#fff1d5':'#83949e'}/><text x={x} y={y+5} textAnchor="middle" fontSize={ion?17:11} fill="#473a29">{ion?'Al³⁺':'Al'}</text></g>})}
 <text x="150" y="278" textAnchor="middle" fontSize="16" fill="#254e62">{dissolved===0?'金属としてまとまっている':dissolved===6?'液の中に広がって残っている':'金属から、液中のイオンへ'}</text></svg><p>灰色のAl：金属の中のアルミニウム<br/>橙色のAl³⁺：水に溶けたアルミニウムイオン</p></div></div>
 <p className="reading-takeaway">{progress===0?'これから化学反応で、物質の性質と存在のしかたが変わります。':'液には塩化アルミニウムの成分と、未反応の塩酸があります。酸性のままでも、液の中身は反応前と同じではありません。'}</p>
 <details><summary>参考：化学反応式</summary><p className="solutions-chemical-formula">{course.reaction.formula}</p><p>(s)は固体、(aq)は水に溶けた状態、(g)は気体です。AlCl₃(aq)は、固体の塩化アルミニウムのかたまりを表すものではありません。水中ではアルミニウムイオンと塩化物イオンとして存在します。</p></details><p className="source-note">{course.reaction.note}</p></figure>;
}

export function PHGuide() {
 return <figure className="combustion-visual solutions-ph"><figcaption>約25℃でのpHと分類</figcaption><div className="solutions-ph-bands"><div><strong>酸性</strong><p>pH &lt; 7</p><small>水素イオンのほうが多い</small></div><div><strong>中性</strong><p>pH = 7</p><small>二つのイオンの濃度が等しい</small></div><div><strong>アルカリ性</strong><p>pH &gt; 7</p><small>水酸化物イオンのほうが多い</small></div></div><p>← 水素イオンが多いほど、pHは小さい</p><p className="source-note">この帯は分類の図で、リトマス紙の色見本ではありません。リトマス紙だけで正確なpHは読み取れません。</p></figure>;
}
