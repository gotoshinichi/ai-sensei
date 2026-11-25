'use client';
import {useId,useState} from 'react';

export default function RecoveryLab(){
 const [method,setMethod]=useState('cool'),[stage,setStage]=useState(0);
 const titleId=useId(),cool=method==='cool',name=cool?'ミョウバン':'食塩',half=cool?6:9,total=half*2;
 const description=stage===0?`${name}${total} gはすべて液の中。まず結晶を出そう。`:stage===1?`${half} gが結晶になり、${half} gは液にとけたまま。次にろ過します。`:`ろ紙に結晶${half} gが残ります。通った液にも${half} gがとけています。`;
 return <figure className="g5s-figure g5s-lab" data-recovery-stage={stage}><figcaption>結晶を出す → ろ過して集める</figcaption><div className="g5s-workbench">
 <label className="g5s-select">取り出す方法<select value={method} onChange={e=>{setMethod(e.target.value);setStage(0)}}><option value="cool">冷やす → ろ過</option><option value="evaporate">水を減らす → ろ過</option></select></label>
 <div className="button-row"><button type="button" className="primary" disabled={stage!==0} onClick={()=>setStage(1)}>① 結晶を出す</button><button type="button" className="primary" disabled={stage!==1} onClick={()=>setStage(2)}>② ろ過する</button><button type="button" className="secondary" onClick={()=>setStage(0)}>最初に戻す</button></div>
 <svg className="g5s-svg" viewBox="0 0 400 280" role="img" aria-labelledby={titleId}><title id={titleId}>{description}</title><rect width="400" height="280" rx="16" fill="#f2f8fc"/>
 <text x="200" y="28" textAnchor="middle" fontSize="21">{stage===0?`${name}がすべてとけた液`:stage===1?cool?'冷やすと結晶が出る':'一部の水を蒸発させ、冷ました後':'結晶はろ紙に、液は下の容器に'}</text>
 {stage<2?<>
 <path d={`M95 ${stage===1&&!cool?141:79}H305V231H95Z`} fill="#c3e6ee"/>
 <path d="M85 60L95 70V231Q200 245 305 231V70L315 60" fill="none" stroke="#456879" strokeWidth="4"/>
 {Array.from({length:stage===0?12:6},(_,i)=><circle key={i} cx={121+i%4*52} cy={(stage===1&&!cool?160:100)+Math.floor(i/4)*34} r="5" fill="#ab602d"/>)}
 {stage===1&&[0,1,2,3].map(i=><path data-crystal="true" key={i} d={`M${128+i*36} 228l12 -20 12 20Z`} fill="#d99a54" stroke="#945d27" strokeWidth="2"/>)}
 <text x="200" y="267" textAnchor="middle" fontSize="20">{stage===0?cool?'40℃・水50 g・12 gとけた液':'20℃・水50 g・18 gとけた液':cool?'20℃：結晶6 g ＋ 液の中6 g':'20℃・水25 g：結晶9 g ＋ 液の中9 g'}</text>
 </>:<>
 <path d="M65 67H235L150 147Z" fill="white" stroke="#567989" strokeWidth="3"/>
 <path d="M150 147V173" stroke="#567989" strokeWidth="7"/>
 {[0,1,2].map(i=><path data-filter-crystal="true" key={i} d={`M${109+i*22} 112l10 -18 10 18Z`} fill="#d99a54" stroke="#945d27" strokeWidth="2"/>)}
 <path d="M84 196H216V239H84Z" fill="#c3e6ee"/><path d="M84 180V239H216V180" fill="none" stroke="#567989" strokeWidth="3"/>
 {[0,1,2,3,4,5].map(i=><circle data-filtrate-solute="true" key={i} cx={101+i%3*45} cy={209+Math.floor(i/3)*18} r="4" fill="#ab602d"/>)}
 <path d="M150 157V190l-6 -9m6 9l6 -9" stroke="#327b91" strokeWidth="3" fill="none"/>
 <text x="250" y="91" fontSize="20">結晶 {half} g</text><text x="250" y="118" fontSize="18">ろ紙に残る</text><text x="246" y="208" fontSize="19">通った水よう液</text><text x="246" y="234" fontSize="18">まだ{half} gとけている</text>
 <text x="200" y="268" textAnchor="middle" fontSize="19">固体の結晶と液を分けられた</text>
 </>}
 </svg><p role="status">{description}</p></div>
 <p>{cool?'水の量を保って40℃から20℃へ冷却し、十分な時間を置いて結晶を出すモデルです。':'20℃で水50 gに食塩18 gをとかした液から、水の一部を蒸発させます。水25 gを残し、20℃まで冷まして十分な時間を置いた状態を示します。'}結晶を含む液をろ過すると、固体として出た分を集められます。まだとけている分はろ紙を通ります。</p>
 <p className="source-note">丸はとけた成分、三角は結晶の記号。大きさ・個数は実物とは異なり、数値は丸めた学習用モデルです。ろ紙への付着などは省略しています。加熱・冷却・ろ過は先生や大人と行います。水を全部蒸発させた場合、容器に固体が残り、ろ過は不要です。</p></figure>;
}
