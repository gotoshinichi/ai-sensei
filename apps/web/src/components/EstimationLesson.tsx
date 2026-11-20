'use client';
import ContentParagraph from '@/components/ContentText';
import {useState} from 'react';
import CalculationSteps from './CalculationSteps';
export function roundTo(value:number,place:number){return Math.floor(value/place+0.5)*place;}
export const pondPoints=[[1,2],[9,0],[18,2],[28,1],[34,5],[32,13],[34,22],[25,24],[17,22],[6,24],[0,19],[2,11]];

export function PondPicture({outline='none',triangle=false,intro=false}:{outline?:'none'|'model'|'inner'|'outer';triangle?:boolean;intro?:boolean}){
 return <svg viewBox="0 0 440 330" role="img" aria-label={triangle?'三角形に近い花だん。みなした底辺12 m、高さ8 m。':`でこぼこのある池。${intro?'ならした横は約29.7 m、たては約19.6 m。':outline==='inner'?'内側の長方形は24 m×16 m。':outline==='outer'?'外側の長方形は34 m×24 m。':outline==='model'?'長方形とみなすと30 m×20 m。':'境界の出入りを見てみよう。'}`}>
 {triangle?<><path d="M65 255 L100 187 L139 154 L166 84 L185 55 L224 101 L249 163 L293 191 L337 255 L260 249 L180 260 L122 251 Z" fill="#d0e4d5" stroke="#477d68" strokeWidth="2"/><path d="M65 255 L185 55 L337 255 Z M185 55 V255" fill="none" stroke="#9d6722" strokeDasharray="6 4" strokeWidth="2"/><text x="170" y="288">底辺 約12 m</text><text x="194" y="170">高さ 約8 m</text></>:<>
 <g transform="translate(50 35) scale(10)"><polygon points={pondPoints.map(p=>p.join(',')).join(' ')} fill="#c8e2ec" stroke="#45768b" strokeWidth="0.2"/>
 {outline==='model'&&<rect x="2" y="2" width="30" height="20" fill="#f4d7a333" stroke="#9d6722" strokeWidth="0.25" strokeDasharray="0.7 0.4"/>}
 {outline==='inner'&&<rect x="5" y="4" width="24" height="16" fill="#c2dccb99" stroke="#477d68" strokeWidth="0.25"/>}
 {outline==='outer'&&<rect x="0" y="0" width="34" height="24" fill="none" stroke="#9d6722" strokeWidth="0.25"/>}</g>
 <text x="220" y="150" textAnchor="middle">公園の池</text>
 <text x="220" y="300" textAnchor="middle" fontSize="16">{intro?'ならした横：約29.7 m':outline==='inner'?'内側：横24 m・たて16 m':outline==='outer'?'外側：横34 m・たて24 m':outline==='model'?'みなした長方形：横約30 m・たて約20 m':'細かな出入りのある境界'}</text>
 {intro&&<text x="220" y="321" textAnchor="middle" fontSize="16">ならしたたて：約19.6 m</text>}</>}
 </svg>;
}
export function EstimationIntro(){return <figure className="fraction-area estimation-visual"><figcaption>この池の広さを、およそ伝えるには？</figcaption><PondPicture intro/><p>測った形から細かな出入りをならして、長さを見積もります。図は考え方を示す説明図です。</p></figure>}

export function AreaGrid({cell=1,show=true}:{cell?:number;show?:boolean}){
 const corners=new Set([0,4,15,19]);
 return <svg viewBox="0 0 420 300" role="img" aria-label={`方眼の図。1辺${cell} m。完全に入るマス16個、境界の半分のマス4個。`}>
 <path d="M120 35 H270 L320 85 V185 L270 235 H120 L70 185 V85 Z" fill="#c8e2ec" stroke="#45768b" strokeWidth="2"/>
 {Array.from({length:20},(_,i)=>{const x=70+(i%5)*50,y=35+Math.floor(i/5)*50;return <g key={i}><rect x={x} y={y} width="50" height="50" fill="none" stroke="#6a8175"/>{show&&<text x={x+25} y={y+29} textAnchor="middle" fontSize="15" fill={corners.has(i)?'#87531d':'#244d37'}>{corners.has(i)?'半分':'1'}</text>}</g>})}
 <text x="195" y="270" textAnchor="middle">1マス：{cell} m × {cell} m ＝ {cell*cell} m²</text>
 </svg>;
}

export default function EstimationLesson({mode,interactive=false}:{mode:string;interactive?:boolean}){
 const [number,setNumber]=useState(248),[place,setPlace]=useState(10),[triangle,setTriangle]=useState(false),[cell,setCell]=useState(1),[show,setShow]=useState(false),[outline,setOutline]=useState<'inner'|'outer'>('inner');
 if(mode==='estimation-round'){
  const rounded=roundTo(number,place),digit=place===10?number%10:Math.floor(number/10)%10;
  return <figure className="fraction-area estimation-visual"><figcaption>残す位の「1つ下」を見よう</figcaption>{interactive&&<><label>もとの数：{number}<input type="range" min="100" max="399" value={number} onChange={e=>setNumber(Number(e.target.value))}/></label><label>どの位まで丸める？<select value={place} onChange={e=>setPlace(Number(e.target.value))}><option value="10">十の位まで</option><option value="100">百の位まで</option></select></label></>}
 <svg viewBox="0 0 440 145" role="img" aria-label={`${number}を${place===10?'十':'百'}の位まで四捨五入すると${rounded}。`}><line x1="40" x2="400" y1="85" y2="85" stroke="#557969"/>{[100,150,200,250,300,350,400].map(v=><g key={v}><line x1={40+(v-100)*1.2} x2={40+(v-100)*1.2} y1="78" y2="92" stroke="#557969"/><text x={40+(v-100)*1.2} y="116" textAnchor="middle" fontSize="13">{v}</text></g>)}<circle cx={40+(number-100)*1.2} cy="85" r="6" fill="#387354"/><text x={40+(number-100)*1.2} y="42" textAnchor="middle" fill="#387354">もと {number}</text><path d={`M${40+(rounded-100)*1.2} 62 l-6 -10 h12 Z`} fill="#996224"/><text x={40+(rounded-100)*1.2} y="20" textAnchor="middle" fill="#996224">概数 {rounded}</text></svg>
 <div className="reading-takeaway"><ContentParagraph>{place===10?'一':'十'}の位の<strong>{digit}</strong>を見ます。{digit>=5?'5以上なので切り上げます。':'4以下なので切り捨てます。'}</ContentParagraph><ContentParagraph>{number}を{place===10?'十':'百'}の位までの概数にすると、{rounded}です。</ContentParagraph></div><p>例：19.6 mを一の位まで丸めると約20 m。小数第一位の6を見ます。</p></figure>;
 }
 if(mode==='estimation-shape')return <figure className="fraction-area estimation-visual"><figcaption>境界と、みなした図形を比べよう</figcaption>{interactive&&<div className="button-row"><button type="button" className="secondary" aria-pressed={!triangle} onClick={()=>setTriangle(false)}>長方形に近い池</button><button type="button" className="secondary" aria-pressed={triangle} onClick={()=>setTriangle(true)}>三角形に近い花だん</button></div>}<PondPicture outline="model" triangle={triangle}/><ContentParagraph>{triangle?'先が細くなる形なので、三角形の公式を使います。':'茶色の点線が、池をならして考えた長方形です。線から出る部分と、長方形の中で足りない部分を比べましょう。'}</ContentParagraph><CalculationSteps text={triangle?'12 × 8 ÷ 2 = 48':'30 × 20 = 600'}/><ContentParagraph>答え　約{triangle?48:600} m²</ContentParagraph>{!interactive&&<><h3>先が細くなる形なら、三角形とみなす</h3><PondPicture triangle/><CalculationSteps text="12 × 8 ÷ 2 = 48"/><p>答え　約48 m²</p></>}</figure>;
 if(mode==='estimation-grid')return <figure className="fraction-area estimation-visual"><figcaption>この図では、境界の4マスはそれぞれ半分</figcaption>{interactive&&<><label>1マスの1辺<select value={cell} onChange={e=>setCell(Number(e.target.value))}><option value="1">1 m</option><option value="2">2 m</option></select></label><button type="button" className="secondary" aria-pressed={show} onClick={()=>setShow(!show)}>{show?'数え方を隠す':'数え方と答えを表示'}</button></>}<AreaGrid cell={cell} show={!interactive||show}/>{(!interactive||show)&&<><p>完全に入る16マスと、半分ずつの4マスを合わせます。</p><CalculationSteps text="16 + 4 ÷ 2 = 18"/><p>18マス分です。1マスの面積をかけます。</p><CalculationSteps text={`18 × ${cell*cell} = ${18*cell*cell}`}/><ContentParagraph>この図の面積は{18*cell*cell} m²です。この例は境界がちょうど半分なので、正確に数えられます。</ContentParagraph></>}<p>実際の曲がった境界では、各マスはちょうど半分とは限りません。平均で半分くらいと判断したなら、結果に「約」を付けます。</p></figure>;
 if(mode==='estimation-bounds')return <figure className="fraction-area estimation-visual"><figcaption>池を内側と外側からはさもう</figcaption>{interactive&&<div className="button-row"><button type="button" className="secondary" aria-pressed={outline==='inner'} onClick={()=>setOutline('inner')}>内側の長方形</button><button type="button" className="secondary" aria-pressed={outline==='outer'} onClick={()=>setOutline('outer')}>外側の長方形</button></div>}{interactive?<PondPicture outline={outline}/>:<div className="ratio-picture-pair"><div><h3>内側に入る長方形</h3><PondPicture outline="inner"/></div><div><h3>全体を囲む長方形</h3><PondPicture outline="outer"/></div></div>}<div className="formula-panel"><CalculationSteps inlineChain text="24 × 16 = 384"/><p>池の面積は384 m²以上</p><CalculationSteps inlineChain text="34 × 24 = 816"/><p>池の面積は816 m²以下</p></div><p>約600 m²という見積もりはこの範囲に入ります。約900 m²なら、外側の長方形より大きくなるため見直します。</p></figure>;
 return <figure className="fraction-area estimation-visual"><figcaption>形と数の両方を、おおまかに考える</figcaption><PondPicture intro outline={!interactive||show?'model':'none'}/>{interactive&&<button type="button" className="secondary" aria-pressed={show} onClick={()=>setShow(!show)}>{show?'もとの見積もりに戻す':'長さを丸めて、式と答えを表示'}</button>}{(!interactive||show)&&<><ol><li>池の出入りをならして、長方形とみなします。</li><li>29.7 mは約30 m、19.6 mは約20 mに四捨五入します。</li><li>長方形の公式で計算します。</li></ol><CalculationSteps text="30 × 20 = 600"/><ContentParagraph><strong>答え　池の面積は約600 m²</strong></ContentParagraph><p>内側の384 m²以上、外側の816 m²以下という範囲にも入っています。</p><p>数だけでなく形も近似なので、「正確に600 m²」とは言えません。</p></>}<p>自分の言葉で「形・丸め方・式・約の理由」を説明できるか、最後の練習で確かめましょう。</p></figure>;
}
