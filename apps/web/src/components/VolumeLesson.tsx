'use client';
import ContentParagraph from '@/components/ContentText';
import {useState} from 'react';
import CalculationSteps from './CalculationSteps';
export const volumeValue=(base:number,height:number)=>Math.round(base*height*100)/100;
const fmt=(n:number)=>String(Math.round(n*100)/100);

export function PrismPicture({width=3,depth=2,height=4,triangle=false,layers=false,water,capacity=false}:{width?:number;depth?:number;height?:number;triangle?:boolean;layers?:boolean;water?:number;capacity?:boolean}){
 const x=65,y=245,w=width*(capacity?12:18),dx=depth*(capacity?6:9),dy=depth*(capacity?4:5),h=height*(capacity?7:20);
 const points=(up:number)=>triangle?`${x},${y-up} ${x+w},${y-up} ${x+dx},${y-dy-up}`:`${x},${y-up} ${x+w},${y-up} ${x+w+dx},${y-dy-up} ${x+dx},${y-dy-up}`;
 return <svg viewBox="0 0 430 320" role="img" aria-label={`${triangle?'三角柱':'四角柱'}。${triangle?'底面の底辺':'底面の横'}${width} cm、${triangle?'三角形の高さ':'底面のたて'}${depth} cm、${capacity?'容器':'柱'}の高さ${height} cm。${water!==undefined?`水の深さ${fmt(water)} cm。`:''}`}>
 <polygon points={`${x},${y} ${x+w},${y} ${x+w},${y-h} ${x},${y-h}`} fill={capacity?'#f5f9fb':'#deeadf'} stroke="#477d68"/>
 <polygon points={triangle?`${x+w},${y} ${x+dx},${y-dy} ${x+dx},${y-dy-h} ${x+w},${y-h}`:`${x+w},${y} ${x+w+dx},${y-dy} ${x+w+dx},${y-dy-h} ${x+w},${y-h}`} fill="#e4eee8" stroke="#477d68"/>
 {water!==undefined&&<><polygon points={`${x},${y} ${x+w},${y} ${x+w},${y-water*7} ${x},${y-water*7}`} fill="#a4cfe8"/><polygon points={`${x+w},${y} ${x+w+dx},${y-dy} ${x+w+dx},${y-dy-water*7} ${x+w},${y-water*7}`} fill="#85b7d5"/><polygon points={points(water*7)} fill="#c2e2f2" stroke="#347394"/><text x={x+5} y={y-water*7-8} fontSize="14">水の深さ {fmt(water)} cm</text></>}
 <polygon points={points(0)} fill="none" stroke="#477d68" strokeDasharray="4 4"/>
 <polygon points={points(h)} fill={capacity?'none':'#b8d9c3'} stroke="#477d68" strokeWidth="2"/>
 {layers&&Array.from({length:height-1},(_,i)=><polyline key={i} points={`${x},${y-(i+1)*20} ${x+w},${y-(i+1)*20} ${x+w+dx},${y-dy-(i+1)*20}`} fill="none" stroke="#829c88"/>)}
 {layers&&Array.from({length:width-1},(_,i)=><g key={i}><line x1={x+(i+1)*18} y1={y} x2={x+(i+1)*18} y2={y-h} stroke="#829c88"/><line x1={x+(i+1)*18} y1={y-h} x2={x+(i+1)*18+dx} y2={y-h-dy} stroke="#829c88"/></g>)}
 {layers&&Array.from({length:depth-1},(_,i)=><g key={i}><line x1={x+(i+1)*9} x2={x+w+(i+1)*9} y1={y-h-(i+1)*5} y2={y-h-(i+1)*5} stroke="#829c88"/><line x1={x+w+(i+1)*9} x2={x+w+(i+1)*9} y1={y-(i+1)*5} y2={y-h-(i+1)*5} stroke="#829c88"/></g>)}
 <text x={x+w/2} y="275" textAnchor="middle" fontSize="14">{triangle?'底辺':'横'} {width} cm</text>
 <text x={triangle?x+w+dx+8:x+w+dx/2} y={y-dy/2+25} textAnchor={triangle?'start':'middle'} fontSize="14">{triangle?'三角形の高さ':'たて'} {depth} cm</text>
 <path d={`M${x-18} ${y} H${x-8} M${x-13} ${y} V${y-h} M${x-18} ${y-h} H${x-8}`} stroke="#996224" fill="none"/>
 <text x="8" y={y-h-15} fontSize="14" fill="#83521d">{capacity?'容器の高さ':'柱の高さ'} {height} cm</text>
 {!capacity&&<text x={x+10} y={y-h-dy-10} fontSize="14" fill="#315c42">緑の面が底面の1つ</text>}
 </svg>;
}

export function CylinderPicture({radius=3,height=5,diameter=false}:{radius?:number;height?:number;diameter?:boolean}){
 const cx=180,y=245,rx=radius*15,ry=rx/3,h=height*10;
 return <svg viewBox="0 0 430 320" role="img" aria-label={`円柱。底面の${diameter?'直径':'半径'}${diameter?radius*2:radius} cm、高さ${height} cm。`}>
 <path d={`M${cx-rx} ${y-h} V${y} A${rx} ${ry} 0 0 0 ${cx+rx} ${y} V${y-h}`} fill="#d9e9df" stroke="#477d68" strokeWidth="2"/>
 <ellipse cx={cx} cy={y} rx={rx} ry={ry} fill="none" stroke="#477d68" strokeDasharray="4 4"/>
 <ellipse cx={cx} cy={y-h} rx={rx} ry={ry} fill="#badac5" stroke="#477d68" strokeWidth="2"/>
 <circle cx={cx} cy={y-h} r="3" fill="#315c42"/><line x1={diameter?cx-rx:cx} x2={cx+rx} y1={y-h} y2={y-h} stroke="#205b80" strokeWidth="3"/>
 <text x={cx} y={y-h-ry-16} textAnchor="middle" fontSize="16">{diameter?'直径':'半径'} {diameter?radius*2:radius} cm</text>
 <path d={`M${cx+rx+16} ${y-h} H${cx+rx+30} M${cx+rx+23} ${y-h} V${y} M${cx+rx+16} ${y} H${cx+rx+30}`} stroke="#996224" fill="none"/>
 <text x={cx+rx+35} y={y-h/2} fontSize="15">高さ {height} cm</text><text x="180" y="300" textAnchor="middle" fontSize="14">2つの円が底面（図では楕円に見えます）</text>
 </svg>;
}

export function VolumeIntro(){return <figure className="fraction-area volume-visual"><figcaption>水を全部移すと、深さはどうなる？</figcaption><div className="ratio-picture-pair"><div><h3>円柱の容器：水がいっぱい</h3><CylinderPicture radius={5} height={12} diameter/></div><div><h3>移した先：水の深さは？</h3><PrismPicture width={15} depth={10} height={20} capacity/></div></div><p>寸法はすべて内側の長さです。こぼさず全部移すと、水の体積は変わりません。2つの図は説明用で、縮尺はそろえていません。</p></figure>}

export default function VolumeLesson({mode,interactive=false}:{mode:string;interactive?:boolean}){
 const [height,setHeight]=useState(mode==='volume-cylinder'?5:mode==='volume-prism'?5:4),[radius,setRadius]=useState(3),[diameter,setDiameter]=useState(false),[width,setWidth]=useState(15),[water,setWater]=useState(5);
 if(mode==='volume-transfer'){
  const base=10*width,depth=942/base;
  return <figure className="fraction-area volume-visual"><figcaption>移す前と後で、同じなのは水の体積</figcaption>{interactive&&<label>水そうの内側の横の長さ<select value={width} onChange={e=>setWidth(Number(e.target.value))}>{[10,15,20].map(v=><option key={v} value={v}>{v} cm</option>)}</select></label>}<div className="ratio-picture-pair"><div><h3>移す前：体積は942 cm³</h3><CylinderPicture radius={5} height={12} diameter/></div><div><h3>移した後：水そうの高さ20 cm</h3><PrismPicture width={width} depth={10} height={20} water={depth} capacity/></div></div><p>図は説明用で、左右の縮尺は異なります。たては10 cmのまま、横を広くすると水の深さが浅くなります。</p><div className="formula-panel"><h3>① 円柱の水の体積</h3><p>直径10 cmを2でわり、半径5 cmにします。</p><CalculationSteps text="5 × 5 × 3.14 × 12 = 78.5 × 12 = 942"/><p>水の体積は942 cm³</p><h3>② 移した先の底面積</h3><CalculationSteps inlineChain text={`10 × ${width} = ${base}`}/><ContentParagraph>底面積は{base} cm²</ContentParagraph><h3>③ 体積を底面積でわる</h3><CalculationSteps inlineChain text={`底面積 × 水の深さ ＝ 水の体積`}/><CalculationSteps text={`942 ÷ ${base} = ${fmt(depth)}`}/><ContentParagraph>答え　水の深さは{fmt(depth)} cm</ContentParagraph><ContentParagraph>{fmt(depth)} cmは20 cmより小さいので、あふれません。</ContentParagraph><CalculationSteps inlineChain text={`${base} × ${fmt(depth)} = 942`}/><p>底面積×深さでもとの体積に戻ることを確かめられます。</p></div></figure>;
 }
 if(mode==='volume-capacity')return <figure className="fraction-area volume-visual"><figcaption>水の深さまでの体積を求めよう</figcaption>{interactive&&<label>水の深さ：{water} cm<input type="range" min="1" max="10" value={water} onChange={e=>setWater(Number(e.target.value))}/></label>}<PrismPicture width={10} depth={10} height={10} water={water} capacity/><p>この容器の内側は、たて10 cm、横10 cm、高さ10 cmです。水が途中までなら、水の深さを使います。</p><div className="formula-panel"><CalculationSteps text={`10 × 10 × ${water} = ${100*water}`}/><ContentParagraph>答え　水の体積は{100*water} cm³</ContentParagraph><CalculationSteps inlineChain text={`${100*water} ÷ 1000 = ${water/10}`}/><ContentParagraph>同じ量をLで表すと{water/10} Lです。</ContentParagraph></div><div className="reading-takeaway"><p>1 cm³＝1 mL</p><p>1000 cm³＝1000 mL＝1 L</p><p>1 m³＝1000 L</p></div></figure>;
 if(mode==='volume-cylinder'){
  const base=volumeValue(radius*radius,3.14);
  return <figure className="fraction-area volume-visual"><figcaption>円の面積を、高さの分だけ積み上げる</figcaption>{interactive&&<><label>底面の半径：{radius} cm<input type="range" min="1" max="5" value={radius} onChange={e=>setRadius(Number(e.target.value))}/></label><label>円柱の高さ：{height} cm<input type="range" min="1" max="12" value={height} onChange={e=>setHeight(Number(e.target.value))}/></label><button type="button" className="secondary" aria-pressed={diameter} onClick={()=>setDiameter(!diameter)}>{diameter?'半径の表示に戻す':'直径で表示してみる'}</button></>}<CylinderPicture radius={radius} height={height} diameter={diameter}/>{diameter&&<><p>直径から半径に直します。</p><CalculationSteps inlineChain text={`${radius*2} ÷ 2 = ${radius}`}/></>}<div className="formula-panel"><h3>① 底面積（円の面積）</h3><CalculationSteps text={`${radius} × ${radius} × 3.14 = ${base}`}/><ContentParagraph>底面積は{base} cm²</ContentParagraph><h3>② 底面積×高さ</h3><CalculationSteps text={`${base} × ${height} = ${volumeValue(base,height)}`}/><ContentParagraph>答え　体積は{volumeValue(base,height)} cm³</ContentParagraph></div><p>円周率は3.14として計算しています。円周ではなく、円の内側の広さに高さをかけます。</p></figure>;
 }
 const triangle=mode==='volume-prism',base=6;
 return <figure className="fraction-area volume-visual"><figcaption>{triangle?'2つの「高さ」を見分けよう':'1 cm³の立方体を積んでみよう'}</figcaption>{interactive&&<label>{triangle?'角柱の高さ':'積む段数（1段は高さ1 cm）'}：{height}{triangle?' cm':'段'}<input type="range" min="1" max="7" value={height} onChange={e=>setHeight(Number(e.target.value))}/></label>}<PrismPicture width={triangle?4:3} depth={triangle?3:2} height={height} triangle={triangle} layers={!triangle}/>{triangle&&<><h3>底面の三角形を真上から見る</h3><svg viewBox="0 0 430 230" role="img" aria-label="底面は直角三角形。底辺4 cm、三角形の高さ3 cm。柱の高さとは別の長さ。"><polygon points="95,170 295,170 95,40" fill="#badac5" stroke="#477d68" strokeWidth="2"/><path d="M95 155 H110 V170" fill="none" stroke="#205b80"/><text x="180" y="200">底辺 4 cm</text><text x="5" y="100" fontSize="13">三角形の高さ</text><text x="40" y="120">3 cm</text></svg><ContentParagraph>青い直角の印を確かめましょう。三角形の高さ3 cmは底面の中、柱の高さ{height} cmは2つの底面の間です。</ContentParagraph></>}<div className="formula-panel"><h3>① 底面積を求める</h3><CalculationSteps inlineChain text={triangle?'4 × 3 ÷ 2 = 6':'2 × 3 = 6'}/><ContentParagraph>底面積は6 cm²{!triangle?'。高さ1 cmの1段には、1 cm³の立方体が6個入ります。':''}</ContentParagraph><h3>② 高さをかける</h3><CalculationSteps inlineChain text="体積 ＝ 底面積 × 高さ"/><CalculationSteps text={`6 × ${height} = ${base*height}`}/><ContentParagraph>答え　体積は{base*height} cm³</ContentParagraph></div><p>底面積は変えずに、高さだけを変えています。同じ底面の形を積み重ねるほど、体積が増えます。</p></figure>;
}
