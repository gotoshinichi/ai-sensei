function Leaf({x,y,angle=0,scale=1}:{x:number;y:number;angle?:number;scale?:number}){return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}><path d="M-30 0 Q-5-35 30 0 Q5 30-30 0Z" fill="#b98a42" stroke="#78592f" strokeWidth="2"/><path d="M-27 0 H32 M-8 0 L0-12 M5 0 L12 12" fill="none" stroke="#78592f" strokeWidth="2"/></g>}
export default function DecompositionDiagram({choice,progress,revealed}:{choice:number;progress:number;revealed:boolean}){
 const p=revealed?progress/100:0;
 return <svg className="life-scene decomposition-diagram" viewBox="0 0 440 390" role="img" aria-label={['落ち葉が地面に落ち、重なって積もる','ダンゴムシなどの小動物が落ち葉を食べ、細かなかけらにする','菌類の菌糸が落ち葉に広がり、細菌などとともに分解する'][choice]}>
 <path d="M15 285 H425 V375 H15Z" fill="#d7bd92"/><text x="35" y="360" fontSize="17">土</text>
 {choice===0?<>{Array.from({length:9},(_,i)=>{const t=Math.max(0,Math.min(1,p*2.7-i*.2));return <g key={i} opacity={t?1:0} data-falling-leaf={i}><Leaf x={85+(i%4)*82+Math.sin(t*6+i)*10} y={40+t*(228-Math.floor(i/4)*15)} angle={i*31+t*45}/></g>})}<text x="220" y="35" textAnchor="middle" fontSize="19">落ち葉が、地面に重なっていく</text></>:choice===1?<>
 <g opacity={1-p*.9}><Leaf x={160} y={250} scale={1.7}/><Leaf x={295} y={263} angle={-15} scale={1.2}/></g>
 {Array.from({length:16},(_,i)=><path key={i} d="M-8-4 L7-6 L4 7 L-6 4Z" fill="#b98a42" stroke="#78592f" opacity={p} transform={`translate(${105+(i%8)*30} ${245+Math.floor(i/8)*25}) rotate(${i*31})`}/>)}
 <g transform={`translate(${90+p*170} 214)`}><ellipse rx="29" ry="17" fill="#838a90" stroke="#4e5b63" strokeWidth="2"/>{[-15,-5,5,15].map(x=><path key={x} d={`M${x}-14 V14 l-6 11 M${x} 14 l6 11`} stroke="#4e5b63" fill="none"/>)}<circle cx="25" cy="-3" r="3"/></g>
 <text x="220" y="40" textAnchor="middle" fontSize="19">ダンゴムシなどが食べて細かくする</text><text x="220" y="78" textAnchor="middle" fontSize="17">小動物の口元 → 落ち葉のかけら</text>
 </>:<>
 <g opacity={1-p*.8}>{[80,150,230,320].map((x,i)=><Leaf key={x} x={x} y={263-i%2*15} angle={i*40} scale={.65}/>)}</g>
 <g className="fungal-hyphae" stroke="#9165a8" strokeWidth="4" fill="none" strokeDasharray="400" strokeDashoffset={400*(1-p)}>{[90,180,270,350].map(x=><path key={x} d={`M${x} 310 V255 l-22-20 m22 20 l24-28 m-24 28 v-38 m0 66 l-26-16 m26 16 l25-12`}/>)}</g>
 <text x="220" y="35" textAnchor="middle" fontSize="19">菌類（カビ・キノコの仲間）が分解</text><text x="220" y="65" textAnchor="middle" fontSize="17">紫の糸：菌糸（きんし）を拡大した図</text>
 <g opacity={p}><path d={`M220 225 V${225-p*100} l-7 10 m7-10 l7 10`} fill="none" stroke="#478fa8" strokeWidth="4"/><text x="220" y="105" textAnchor="middle" fontSize="18">二酸化炭素・水などへ</text></g>
 <text x="220" y="350" textAnchor="middle" fontSize="16">細菌も分解に関わります</text>
 </>}
 </svg>;
}
