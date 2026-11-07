import type {ReactNode} from 'react';

type Point=[number,number];
function Dot({points,progress,color='#e6ac36'}:{points:Point[];progress:number;color?:string}){
 const lengths=points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1]));
 let distance=lengths.reduce((a,b)=>a+b,0)*progress/100;
 for(let i=0;i<lengths.length;i++){if(distance<=lengths[i]||i===lengths.length-1){const t=distance/lengths[i];return <circle className="body-flow-dot" cx={points[i][0]+(points[i+1][0]-points[i][0])*t} cy={points[i][1]+(points[i+1][1]-points[i][1])*t} r="7" fill={color} stroke="white" strokeWidth="2"/>}distance-=lengths[i];}
 return null;
}
export default function BodyFlowDiagram({kind,choice,progress,revealed,description}:{kind:'digestion'|'circulation';choice:number;progress:number;revealed:boolean;description?:string}){
 const text=(x:number,y:number,t:string)=><text x={x} y={y} textAnchor="middle" fontSize="18">{t}</text>;
 let drawing:ReactNode;
 if(kind==='digestion'){
  const parts=['M220 42 V65','M220 115 Q295 102 274 155 Q255 183 215 160','M215 160 L180 198 H260 V220 H180 V244 H260','M260 244 V272 H155 V180 H290 V294 H220 V320'];
  const path:Point[]=[[220,42],[220,115],[259,124],[274,145],[251,167],[215,160],[180,198],[260,198],[260,220],[180,220],[180,244],[260,244],[260,272],[155,272],[155,180],[290,180],[290,294],[220,294],[220,320]];
  drawing=<><path d="M160 25 Q220 0 280 25 L320 110 V325 H120 V110Z" fill="#f4e8da" stroke="#c3aa91"/><path d="M220 65 V115" fill="none" stroke="#cbb4ae" strokeWidth="13"/>{parts.map((d,i)=><path key={i} data-organ={i} data-selected={choice===i} d={d} fill="none" stroke={choice===i?'#d16e40':'#d9c3b8'} strokeWidth={choice===i?19:13} strokeLinejoin="round" strokeLinecap="round"/>)}{text(75,50,'口')}{text(70,104,'食道')}{text(350,138,'胃')}{text(63,222,'小腸')}{text(355,278,'大腸')}{text(220,350,'肛門へ ↓')}
   <path d="M95 45 H207 M100 100 H207 M280 138 H330 M95 220 H165 M299 275 H327" stroke="#829697" fill="none"/>
   {revealed&&<Dot points={path} progress={progress}/>}{text(220,385,'点：食べ物や、吸収されなかった残り')}
   {text(220,412,'小腸では養分の多くが吸収されます。')}</>;
 }else{
  const routes:Point[][]=[[[195,170],[95,170],[95,50],[195,50],[245,50],[345,50],[345,170],[245,170]],[[245,190],[390,190],[390,345],[245,345],[195,345],[50,345],[50,190],[195,190]],[[245,190],[310,190],[310,265],[260,265],[260,300],[125,300],[125,190],[195,190]]];
  drawing=<>{routes.map((points,i)=><g key={i} data-route={i} data-selected={choice===i} opacity={choice===i?1:.25}><polyline points={points.map(p=>p.join(',')).join(' ')} fill="none" stroke={i===0?'#468cad':i===1?'#bf7079':'#9280b2'} strokeWidth={choice===i?7:4} strokeLinejoin="round"/>{revealed&&<Dot points={points} progress={progress} color={i===0?'#468cad':i===1?'#bf7079':'#9280b2'}/>}</g>)}
   <ellipse cx="220" cy="50" rx="38" ry="25" fill={choice===0?'#edaca4':'#e8d3ce'}/>{text(220,57,'肺')}
   <path d="M220 207 C165 171 190 139 220 160 C250 139 275 171 220 207" fill="#ce8587"/>{text(220,186,'心臓')}
   <rect x="171" y="324" width="98" height="40" rx="19" fill={choice===1?'#9ac281':'#d5dfcf'}/>{text(220,351,'全身')}
   <path d="M231 243 C190 220 190 299 231 280 Q212 263 231 243 M249 243 C290 220 290 299 249 280 Q268 263 249 243" fill={choice===2?'#9f79b5':'#d6c7df'}/>{text(240,233,'腎臓')}
   <g opacity={choice===2?1:.3}><path d="M240 285 V394 l-7-10 m7 10 l7-10" stroke="#bd9a46" strokeWidth="4" fill="none"/>{text(330,403,'尿 → ぼうこうへ')}</g>
   {text(90,123,'肺へ ↑')}{text(350,123,'↓ 心臓へ')}{text(60,279,'↑ 心臓へ')}{text(384,294,'↓ 全身へ')}{text(220,440,'血液は腎臓からも心臓へ戻ります。')}
  </>;
 }
 return <svg className="life-scene body-flow-diagram" viewBox="0 0 440 465" role="img" aria-label={description}><title>{kind==='digestion'?'口から肛門まで続く食べ物の経路':'心臓と肺・全身・腎臓をつなぐ血液の経路。尿は別の道へ。'}</title>{drawing}</svg>;
}
