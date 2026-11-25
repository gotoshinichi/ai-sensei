'use client';
import {useId, type ReactNode} from 'react';

function Scene({title,children}:{title:string;children:ReactNode}) {
 const id=useId();
 return <svg className="g5s-svg" viewBox="0 0 400 300" role="img" aria-labelledby={id}><title id={id}>{title}</title><rect x="1" y="1" width="398" height="298" rx="16" fill="#f2f8fc"/>{children}</svg>;
}
function Ion({x,y,positive}:{x:number;y:number;positive:boolean}) {
 return <g><circle cx={x} cy={y} r="13" fill={positive?'#b85c32':'#52759b'}/><text x={x} y={y+6} textAnchor="middle" fill="white" fontSize="20">{positive?'+':'−'}</text></g>;
}
// A water molecule is a simplified oval, not a literal shape or scale.
function Water({x,y,angle=0}:{x:number;y:number;angle?:number}) {
 return <g transform={`translate(${x} ${y}) rotate(${angle})`}><ellipse rx="25" ry="13" fill="#d1eced" stroke="#347b88" strokeWidth="1.5"/><text x="-12" y="5" textAnchor="middle" fontSize="17">−</text><text x="12" y="5" textAnchor="middle" fontSize="17">+</text></g>;
}
export default function MolecularFigure({kind}:{kind:'hydration'|'diffusion'|'insoluble'}) {
 if(kind==='hydration')return <figure className="g5s-figure" data-molecular="hydration"><figcaption>水分子がイオンを引き寄せ、取り囲む</figcaption>
 <Scene title="食塩の結晶はプラスとマイナスのイオンの集まり。表面から離れたイオンを水分子が取り囲む水和の模式図">
 <text x="200" y="29" textAnchor="middle">結晶の表面 → 水に囲まれたイオン</text>
 {[0,1,2].flatMap(row=>[0,1,2].map(col=><Ion key={`${row}-${col}`} x={35+col*30} y={100+row*31} positive={(row+col)%2===0}/>))}
 <text x="65" y="218" textAnchor="middle">食塩の結晶</text>
 <path d="M115 131H172l-10 -7m10 7l-10 7" fill="none" stroke="#32768b" strokeWidth="3"/>
 {[{x:232,y:107,positive:true},{x:330,y:206,positive:false}].map(item=><g key={item.x}>
 <Ion {...item}/>{[0,90,180,270].map(deg=>{const r=deg*Math.PI/180;return <Water key={deg} x={item.x+Math.cos(r)*43} y={item.y+Math.sin(r)*43} angle={deg+(item.positive?0:180)}/>})}
 </g>)}
 <text x="200" y="284" textAnchor="middle" fontSize="18">水の反対の電気的な側が内を向く</text>
 </Scene><p>茶色の＋はナトリウムイオン、青色の−は塩化物イオン。だ円は水分子です。水分子の＋・−は、分子内の電気的な偏りを示し、水分子そのものがイオンであるという意味ではありません。</p>
 <p className="source-note">位置・形・大きさ・水分子の数は模式図です。水分子は入れ替わり、イオンも動き続けます。砂糖の場合は砂糖の分子を保ったまま水に取り囲まれます。</p></figure>;
 if(kind==='diffusion')return <figure className="g5s-figure" data-molecular="diffusion"><figcaption>一粒ずつは不規則に動き、全体として広がる</figcaption>
 <Scene title="熱運動で向きを変え続けるイオン。濃い所に集まっていた同じ数のイオンが拡散し、液全体に広がる。均一になっても熱運動は続く">
 <text x="200" y="27" textAnchor="middle">熱運動：ぶつかって向きを変える</text>
 <path d="M65 65L120 100L168 57L215 96L264 57L320 88l-10 -1m10 1l-5 -9" fill="none" stroke="#965326" strokeWidth="3" strokeDasharray="7 4"/>
 <Ion x={65} y={65} positive/><Water x={130} y={56}/><Water x={239} y={116} angle={20}/>
 <rect x="18" y="154" width="155" height="107" rx="12" fill="#d1eaf1"/><rect x="227" y="154" width="155" height="107" rx="12" fill="#d1eaf1"/>
 {[[42,176],[70,176],[98,176],[42,205],[70,205],[98,205]].map(([x,y],i)=><Ion key={i} x={x} y={y} positive={i%2===0}/>)}
 {[[252,176],[310,183],[355,176],[263,237],[309,227],[356,239]].map(([x,y],i)=><Ion key={i} x={x} y={y} positive={i%2===0}/>)}
 <text x="200" y="214" textAnchor="middle" fontSize="26">→</text>
 <text x="95" y="287" textAnchor="middle" fontSize="18">はじめ：一か所に多い</text><text x="305" y="287" textAnchor="middle" fontSize="18">後：全体に広がる</text>
 </Scene><p>上の折れ線は、一つのイオンが進む道すじの例です。下の二つの図のイオンの数は同じです。全体では偏りが減りますが、一粒ずつが同じ方向に進むわけではありません。</p><p className="source-note">下図では水分子を省略しています。実際には水に囲まれながら動きます。粒の位置はある瞬間の例で、均一になった後も動き続けます。</p></figure>;
 return <figure className="g5s-figure" data-molecular="insoluble"><figcaption>石英は、細かく砕いても中のつながりが残る</figcaption><Scene title="石英の粒の内部には原子の強いつながりがある。水が触れても通常はほとんどばらばらにならない">
 <text x="200" y="30" textAnchor="middle">水が触れても、ほぼ固体のまま</text>
 <rect x="24" y="54" width="352" height="195" rx="16" fill="#d1eaf1"/>
 {[0,1,2].flatMap(row=>[0,1,2,3].map(col=><g key={`${row}-${col}`}>{col<3&&<path d={`M${113+col*57} ${110+row*49}h57`} stroke="#637783" strokeWidth="5"/>}{row<2&&<path d={`M${113+col*57} ${110+row*49}v49`} stroke="#637783" strokeWidth="5"/>}<circle cx={113+col*57} cy={110+row*49} r="10" fill="#798f9b"/></g>))}
 <Water x={64} y={96} angle={40}/><Water x={330} y={180} angle={120}/><Water x={194} y={72}/>
 <text x="200" y="281" textAnchor="middle" fontSize="19">線：原子同士の強いつながり</text></Scene><p className="source-note">石英の網目状の結合を簡略化した図です。原子の種類・配列・数・縮尺は実物どおりではありません。水と油が分かれる理由は、この固体の例とは異なります。</p></figure>;
}
