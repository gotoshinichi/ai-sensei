import ContentParagraph, {ContentLabel} from '@/components/ContentText';
import {useId} from 'react';
import course from '../../../../content/courses/science-grade6/science-grade6-electricity/v1/course.json';

function SolarScene({level,animate}:{level:number;animate:boolean}) {
 const skyId=useId();
 const top=['#101b39','#685c91','#80b7de','#62bce9'][level];
 const bottom=['#263b5a','#f1b6a2','#f8ddb3','#e5f7ff'][level];
 return <g className={animate?'solar-scene solar-scene-animated':'solar-scene'} data-light-level={level}>
 <defs><linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1"><stop className="solar-sky-top" offset="0%" stopColor={top}/><stop className="solar-sky-bottom" offset="100%" stopColor={bottom}/></linearGradient></defs>
 <rect x="5" y="5" width="310" height="165" rx="16" fill={`url(#${skyId})`}/>
 <g className="solar-night" opacity={1-level/3}>{[[35,32],[155,29],[185,61],[280,95]].map(([x,y])=><path key={x} d={`M${x-3} ${y} h6 M${x} ${y-3} v6`} stroke="#f1f5ff" strokeWidth="2"/>)}<path d="M270 23 A18 18 0 1 0 290 49 A21 21 0 0 1 270 23" fill="#e2eafa"/></g>
 <g className="solar-sun" opacity={level/3} style={{transform:`translate(65px,${[125,105,72,43][level]}px)`}}><circle r="24" fill="#ffda6b"/>{[0,45,90,135,180,225,270,315].map(angle=><path key={angle} d="M0-30 v-8" stroke="#ffe6a3" strokeWidth="3" transform={`rotate(${angle})`}/>)}</g>
 <g className="solar-rays" opacity={level/3}>{[0,1,2].map(i=><path key={i} d={`M${100+i*23} 68 l23 23 m-8-1 h8 v-8`} stroke="#ffe498" strokeWidth="4" fill="none"/>)}</g>
 <path d="M125 100 h140 l-30 65 H95 Z" fill={['#294055','#3d5873','#467e9b','#438cae'][level]} stroke="#244d68" strokeWidth="3"/>{[0,1,2].map(i=><path key={i} d={`M${153+i*33} 100 l-30 65`} stroke="#b2d6e6"/>)}<path d="M110 132 h140" stroke="#b2d6e6"/>
 </g>;
}

export function ElectricDevice({kind='light',on=false,animate=false,brightness=3}:{kind?:string;on?:boolean;animate?:boolean;brightness?:number}) {
 const strength=on?Math.max(1,Math.min(3,brightness)):0;
 const label=course.devices.find(d=>d.id===kind)?.output||'光';
 return <svg className="electric-device" viewBox="0 0 240 180" role="img" aria-label={`${label}への変換：${on?'動作中':'停止中'}${kind==='light'?`、明るさ${strength} / 3`:''}`} data-brightness={kind==='light'?strength:undefined}>
 <title>{label}への変換</title><rect x="20" y="20" width="200" height="140" rx="20" fill="#eef6fa"/>
 {kind==='light'?<>{on&&<circle className="electric-glow" cx="120" cy="75" r={35+strength*9} fill="#ffd343" opacity={strength*.18}/>}<circle cx="120" cy="75" r="33" fill={['#d1dde2','#b5aa76','#f4ce59','#fff2a1'][strength]} stroke="#52758a" strokeWidth="3"/><path d="M102 106 v22 h36 v-22 M105 138 h30" fill="none" stroke="#52758a" strokeWidth="4"/>{on&&[0,60,120,180,240,300].map(a=><path key={a} d={`M120 ${37-strength*4} v-${5+strength*4}`} stroke="#c0861c" strokeWidth={1+strength} opacity={strength/3} transform={`rotate(${a} 120 75)`}/>)}</>:kind==='sound'?<><path d="M60 70 h25 l35-25 v90 l-35-25 H60 Z" fill="#6399ad"/>{[0,1,2].map(i=><path key={i} d={`M${140+i*16} ${65-i*12} q${22+i*5} ${25+i*12} 0 ${50+i*24}`} fill="none" stroke={on?'#277b96':'#bccbd0'} strokeWidth="4" className={on&&animate?'electric-wave':''}/>)}</>:kind==='heat'?<><path d="M55 115 h130 v22 H55 Z" fill="#688f9f"/>{[75,120,165].map(x=><path key={x} d={`M${x} 100 q-15-15 0-30 t0-30`} fill="none" stroke={on?'#c76b38':'#bccbd0'} strokeWidth="6" className={on&&animate?'electric-wave':''}/>)}</>:<g className={on&&animate?'electric-spin':''} style={{transformOrigin:'120px 85px'}}>{[0,120,240].map(a=><ellipse key={a} cx="120" cy="56" rx="14" ry="32" fill={on?'#438f9e':'#aabec7'} transform={`rotate(${a} 120 85)`}/>)}<circle cx="120" cy="85" r="14" fill="#254e62"/></g>}
 </svg>;
}
export function EnergyMeter({value,label}:{value:number;label:string}) {
 return <div className="electric-meter"><strong>{label}：{value} / 100</strong><div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}><span style={{width:`${value}%`}}/></div></div>;
}
export function GeneratorPicture({solar=false,active=false,speed=1,animate=false}:{solar?:boolean;active?:boolean;speed?:number;animate?:boolean}) {
 return <svg className="electric-generator" viewBox="0 0 320 190" role="img" aria-label={solar?`光電池：${active?'光を受けて発電':'暗く、発電していない'}`:`手回し発電機：${active?'回して発電':'停止'}`}>
 {solar?<SolarScene level={active?Math.max(1,Math.min(3,speed)):0} animate={animate}/>:<><rect x="65" y="65" width="180" height="95" rx="16" fill="#d9ebf0" stroke="#49778a" strokeWidth="3"/><circle cx="155" cy="107" r="32" fill="#89b5c3"/><g className={active&&animate?'electric-spin':''} style={{transformOrigin:'155px 107px',animationDuration:`${2/Math.max(speed,1)}s`}}><path d="M155 107 L195 68" stroke="#355c6d" strokeWidth="8"/><circle cx="195" cy="68" r="10" fill="#e0a647"/></g></>}
 <text x="160" y="185" textAnchor="middle" fontSize="16" fill="#254e62">{solar?'光 → 電気':'運動 → 電気'}</text></svg>;
}
export function EnergyFlow({steps,horizontal=false}:{steps:string[];horizontal?:boolean}) {
 return <ol className={horizontal?'electric-flow electric-flow-horizontal':'electric-flow'}>{steps.map((s,i)=><li key={`${i}-${s}`}><span>{s}</span>{i<steps.length-1&&<b aria-hidden="true">{horizontal?'→':'↓'}</b>}</li>)}</ol>;
}
export function StreetScene({dark=false,person=false,on=false}:{dark?:boolean;person?:boolean;on?:boolean}) {
 return <svg className="electric-street" viewBox="0 0 440 240" role="img" aria-label={`${dark?'夜・暗い':'昼・明るい'}、${person?'人がいる':'人がいない'}、明かりは${on?'点灯':'消灯'}`}>
 <rect x="5" y="5" width="430" height="230" rx="15" fill={dark?'#27465c':'#e1f1f7'}/><circle cx="60" cy="48" r="22" fill={dark?'#e9eff6':'#f8d06e'}/><path d="M20 200 H420" stroke="#8da4ad" strokeWidth="12"/><path d="M310 200 V65 h-55" fill="none" stroke="#89acbc" strokeWidth="9"/>
 {on&&<path d="M235 85 L170 194 H320 L260 85" fill="#ffdf81" opacity=".35"/>}<rect x="230" y="65" width="52" height="20" rx="8" fill={on?'#ffe498':'#9ab2be'}/>
 {person&&<g stroke={dark?'#fff':'#294f64'} strokeWidth="7" fill="none"><circle cx="125" cy="132" r="13"/><path d="M125 145 v30 m0-20 l-22 16 m22-16 l20 16 m-20 4 l-17 24 m17-24 l17 24"/></g>}
 <text x="220" y="30" textAnchor="middle" fill={dark?'white':'#254e62'} fontSize="17">{dark?'夜・暗い':'昼・明るい'} ／ {person?'人がいる':'人がいない'}</text></svg>;
}
export function ReadingElectricity({id}:{id:string}) {
 if(id==='generate')return <figure className="combustion-visual"><figcaption>電気に変える前のエネルギーに注目</figcaption><div className="combustion-pair"><GeneratorPicture active/><GeneratorPicture solar active/></div><p>運動や光から電気をつくり、回路でつないだ道具へ供給します。</p></figure>;
 if(id==='store')return <figure className="combustion-visual"><figcaption>充電と放電は、エネルギーの移動先が違う</figcaption><EnergyFlow steps={['充電：発電機 → コンデンサー','ためた状態：発電を止めてもエネルギーが残る','放電：コンデンサー → 明かり']}/><EnergyMeter value={80} label="蓄えたエネルギーの例"/></figure>;
 if(id==='convert')return <div className="electric-device-grid">{course.devices.map(d=><figure className="combustion-visual" key={d.id}><figcaption>電気 → <ContentLabel>{d.output}</ContentLabel></figcaption><ElectricDevice kind={d.id} on/><ContentParagraph>{d.name}：{d.example}</ContentParagraph><ContentParagraph>{d.note}</ContentParagraph></figure>)}</div>;
 if(id==='efficient')return <figure className="combustion-visual"><figcaption>同じ100から始め、同じ5段階の後を比べる</figcaption><div className="combustion-pair"><EnergyMeter value={50} label="豆電球の残量"/><EnergyMeter value={80} label="LEDの残量"/></div><p>豆電球：100 − 10 × 5 ＝ 50 ／ LED：100 − 4 × 5 ＝ 80</p><ContentParagraph className="source-note">{course.models.comparison.note}</ContentParagraph></figure>;
 if(id==='control')return <figure className="combustion-visual"><figcaption>情報を調べる → 条件を判断 → 動かす</figcaption><EnergyFlow steps={['明るさセンサー・人を調べるセンサー','暗い、かつ、人がいる？','はい：点灯 ／ いいえ：消灯','またセンサーの情報を調べる']}/></figure>;
 return <figure className="combustion-visual"><figcaption>発電・蓄電・変換・制御をつなげる</figcaption><EnergyFlow steps={['昼：光電池で電気をつくる','蓄電装置にため、夜へ','夜：蓄えた電気をLEDで光に変える','センサーとプログラムで点灯条件を決める']}/><p>ためた量が足りることと、必要な明るさが得られることも確かめます。</p></figure>;
}
