import {useId} from 'react';
const ink='#355669';
function Text({x=220,y,children}:{x?:number;y:number;children:React.ReactNode}){return <text x={x} y={y} textAnchor="middle" fontSize="17" fill={ink}>{children}</text>}
export function PhaseDisk({angle,r=35}:{angle:number;r?:number}){
 const waxing=angle<=Math.PI;const points=[];
 for(let i=0;i<=50;i++){const y=-r+2*r*i/50;points.push(`${(waxing?1:-1)*Math.sqrt(Math.max(0,r*r-y*y))},${y}`)}
 for(let i=50;i>=0;i--){const y=-r+2*r*i/50;points.push(`${(waxing?1:-1)*Math.cos(angle)*Math.sqrt(Math.max(0,r*r-y*y))},${y}`)}
 return <g data-phase-angle={angle}><circle r={r} fill="#34465c" stroke="#9babb7"/><polygon points={points.join(' ')} fill="#ffdf88"/></g>;
}
function Earth({x,y,r=30}:{x:number;y:number;r?:number}){return <g><circle cx={x} cy={y} r={r} fill="#83b8d0" stroke="#477890"/><path d={`M${x-r*.6} ${y-r*.6} q${r*.6} ${-r*.1} ${r*.8} ${r*.4} t${-r*.5} ${r*.9}Z`} fill="#81ad76"/></g>}
function LitMoon({x,y,sx,sy,r=22}:{x:number;y:number;sx:number;sy:number;r?:number}){const a=Math.atan2(sy-y,sx-x)*180/Math.PI;return <g transform={`translate(${x} ${y}) rotate(${a})`}><circle r={r} fill="#34465c"/><path d={`M0 ${-r} A${r} ${r} 0 0 1 0 ${r}Z`} fill="#ffdf88"/></g>}
export function MoonLightScene({choice,progress,description}:{choice:number;progress:number;description?:string}){
 const id=useId(),p=progress/100,a=p*Math.PI*2;
 const sx=choice===2?220:40,sy=choice===2?205:110;
 const ex=choice===2?220+125*Math.cos(a):225,ey=choice===2?205+85*Math.sin(a):285;
 const mx=choice===0?340:choice===1?225-100*Math.cos(a):ex+43*Math.cos(a*4),my=choice===0?100:choice===1?230+100*Math.sin(a):ey+43*Math.sin(a*4);
 return <svg className="life-scene earth-space-scene moon-light-scene" viewBox="0 0 440 470" role="img" aria-label={description}><defs><marker id={id} markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="#4a9fac"/></marker></defs><Text y={30}>{['太陽 → 月 → 地上の人の目','月は地球の周りを公転する','地球と月は、太陽の周りも進む'][choice]}</Text>
 {choice===1&&<circle cx="225" cy="230" r="100" fill="none" stroke="#aabdc7" strokeDasharray="5 5"/>}{choice===2&&<ellipse cx="220" cy="205" rx="125" ry="85" fill="none" stroke="#aabdc7" strokeDasharray="5 5"/>}
 <circle cx={sx} cy={sy} r="25" fill="#efca65"/><Text x={sx} y={sy+48}>太陽</Text>
 <Earth x={ex} y={choice===1?230:ey} r={choice===2?22:34}/><Text x={ex} y={(choice===1?230:ey)+58}>地球</Text>
 <LitMoon x={mx} y={my} sx={sx} sy={sy} r={choice===2?12:24}/><Text x={mx} y={my-35}>月</Text>
 <path d={`M${sx+26} ${sy} L${mx-25} ${my}`} stroke="#d3b052" strokeWidth="3" fill="none"/>
 {choice===0?<><path d="M325 120 L242 252" stroke="#4a9fac" strokeWidth="3" markerEnd={`url(#${id})`}/><circle className="sunlight-dot" cx={p<.5?sx+26+(mx-25-sx-26)*p*2:325-83*(p-.5)*2} cy={p<.5?sy+(my-sy)*p*2:120+132*(p-.5)*2} r="6" fill={p<.5?'#e0b23d':'#298ca7'}/><circle cx="240" cy="255" r="5" fill={ink}/><path d="M240 260 v15 m0-10 l-8 9 m8-9 l7 8" stroke={ink} strokeWidth="3"/><Text x={330} y={280}>地上の人</Text><Text y={365}>反射した光の一部が、目に届く</Text></>:<Text y={380}>光が当たる側は、いつも太陽の方向</Text>}
 <Text y={430}>光の道すじ・天体の動きを別々に確かめよう</Text>
 </svg>;
}
export const phaseAngles=[0,Math.PI/4,Math.PI/2,Math.PI,Math.PI*1.5];
export function LunarPhaseScene({choice,progress,description}:{choice:number;progress:number;description?:string}){
 const angle=phaseAngles[choice]*progress/100,x=240-105*Math.cos(angle),y=170+105*Math.sin(angle);
 return <svg className="life-scene earth-space-scene lunar-phase-scene" viewBox="0 0 440 520" role="img" aria-label={description}>
 <Text y={25}>太陽側の半分は、どの位置でも明るい</Text><circle cx="35" cy="165" r="24" fill="#efca65"/><Text x={35} y={212}>太陽</Text><circle cx="240" cy="170" r="105" fill="none" stroke="#acbfc8" strokeDasharray="5 5"/>{[75,240].map(y=><path key={y} d={`M65 ${y} H405 l-10-5 m10 5 l-10 5`} stroke="#d0ac48" strokeWidth="2" fill="none"/>)}
 <Earth x={240} y={170}/><Text x={240} y={215}>地上の観察者</Text><path d={`M240 170 L${x} ${y}`} stroke="#8fa6b5" strokeDasharray="4 5"/><g data-moon-position={`${x},${y}`}><LitMoon x={x} y={y} sx={-10000} sy={y} r={22}/></g>
 <Text y={322}>↓ この位置で、地上から見ると</Text><g transform="translate(240 385)"><PhaseDisk angle={angle} r={46}/></g>
 <Text y={465}>{['新月','細い月','上弦の半月','満月','下弦の半月'][choice]}の位置まで：{progress}%</Text><Text y={500}>通常の満ち欠け。地球の影による月食とは別</Text>
 </svg>;
}
