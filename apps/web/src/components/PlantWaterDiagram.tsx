const water='#43add6', pale='#b2dfef';

export default function PlantWaterDiagram({choice,progress,revealed,description}:{choice:number;progress:number;revealed:boolean;description?:string}){
 const color=(part:number)=>part===choice?water:pale;
 const t=progress/100;
 const section=['根の断面','茎の断面','葉脈の断面'][choice];
 return <svg className="life-scene plant-water-diagram" viewBox="0 0 440 460" role="img" aria-label={`${description||'根から茎を通り葉に届く水'}。${section}を拡大。選んだ部分を濃い水色、ほかを薄い水色で表示。`}>
  <text x="220" y="26" textAnchor="middle" fontSize="19" fill="#284f5b">注目する場所：{['根','茎','葉'][choice]}</text>
  <path d="M15 300 H260 V350 H15Z" fill="#eadbc1"/>
  <path d="M170 300 V120 M170 190 Q85 195 70 115 Q155 110 170 190 M170 140 Q250 140 260 65 Q180 60 170 140" fill="#a2cb85" stroke="#58845a" strokeWidth="5"/>
  <g data-water-part="root" stroke={color(0)} strokeWidth="7" strokeLinecap="round" fill="none">
   <path d="M120 340 L170 300"/><path d="M170 345 V300"/><path d="M220 340 L170 300"/>
  </g>
  <path data-water-part="stem" d="M170 300 V125" stroke={color(1)} strokeWidth="7" strokeLinecap="round"/>
  <g data-water-part="leaf" stroke={color(2)} fill="none" strokeLinecap="round" strokeLinejoin="round">
   <path d="M170 190 L85 128 M170 140 L245 80" strokeWidth="5"/>
   <path d="M145 172 L115 174 M145 172 L139 144 M120 153 L95 151 M120 153 L118 130 M194 121 L195 93 M194 121 L220 120 M219 101 L221 80 M219 101 L243 99" strokeWidth="3"/>
  </g>
  {revealed&&<g fill="#fff" stroke="#258caf" strokeWidth="2" aria-hidden="true">{t<=.3?[120,170,220].map((x,i)=><circle key={x} cx={x+(170-x)*t/.3} cy={(i===1?345:340)+(300-(i===1?345:340))*t/.3} r="5"/>):t<=.75?<>{[110,160].map(d=><circle key={d} cx="170" cy={300-(t-.3)/.45*d} r="5"/>)}</>:<>{[[-85,-62],[75,-60]].map(([dx,dy],i)=><circle key={i} cx={170+dx*(t-.75)/.25} cy={(i===0?190:140)+dy*(t-.75)/.25} r="5"/>)}</>}</g>}
  <text x="106" y="372" textAnchor="middle" fontSize="18">根：3本とも水の通り道</text>
  <text x="132" y="251" textAnchor="middle" fontSize="18">茎</text>
  <text x="75" y="95" textAnchor="middle" fontSize="18">葉脈</text>
  <path d={choice===0?'M220 330 L285 265':choice===1?'M175 230 H284':'M245 80 L290 181'} fill="none" stroke="#7e9799" strokeWidth="2" strokeDasharray="5 4"/>
  <g className="plant-water-section" data-section={['root','stem','leaf'][choice]}>
   <text x="340" y="156" textAnchor="middle" fontSize="19">{section}</text>
   {choice===2?<><path d="M282 212 Q340 180 398 212 V245 Q340 269 282 245Z" fill="#d6e9be" stroke="#779c67" strokeWidth="3"/><ellipse cx="340" cy="226" rx="25" ry="20" fill="#f4e7bc"/>{[-1,0,1].map(n=><circle key={n} cx={340+n*13} cy="220" r="6" fill={water}/>)}<path d="M320 237 H360" stroke="#a7ba75" strokeWidth="5"/></>:<><circle cx="340" cy="223" r="54" fill="#d8e7ba" stroke="#779c67" strokeWidth="3"/>{choice===0?<><circle cx="340" cy="223" r="29" fill="#f4e7bc"/>{[0,1,2,3,4].map(n=><circle key={n} cx={340+15*Math.cos(n*Math.PI*2/5)} cy={223+15*Math.sin(n*Math.PI*2/5)} r="7" fill={water}/>)}</>:Array.from({length:8},(_,n)=><circle key={n} cx={340+35*Math.cos(n*Math.PI/4)} cy={223+35*Math.sin(n*Math.PI/4)} r="6" fill={water}/>)}</>}
   <text x="340" y="309" textAnchor="middle" fontSize="17">水色：水の通り道</text><text x="340" y="334" textAnchor="middle" fontSize="17">（道管）</text>
  </g>
  <text x="220" y="410" textAnchor="middle" fontSize="17">濃い水色＝選んだ場所 ／ 薄い水色＝ほかの場所</text>
  <text x="220" y="439" textAnchor="middle" fontSize="16">断面の配置や形は植物の種類で違います。</text>
 </svg>;
}
