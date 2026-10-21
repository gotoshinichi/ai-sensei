import type {ReactNode} from 'react';
import MathFraction,{FractionResult} from './MathFraction';

export function FractionText({text}:{text:string}){
 return <>{text.split(/(\d+\/\d+)/g).map((part,i)=>{const match=part.match(/^(\d+)\/(\d+)$/);return match?<MathFraction key={i} n={match[1]} d={match[2]}/>:part;})}</>;
}
export function VisualBox({title,children}:{title:string;children:ReactNode}){
 return <figure className="fraction-area"><figcaption>{title}</figcaption>{children}</figure>;
}
export function AreaModel({a,b,c,d}:{a:number;b:number;c:number;d:number}){
 return <VisualBox title="四角いピザ1枚を基準にする">
  <div className="area-grid" style={{gridTemplateColumns:`repeat(${b},1fr)`}} role="img" aria-label={`全体${b*d}マス、もとの量${a*d}マス、取った量${a*c}マス`}>
   {Array.from({length:b*d},(_,i)=><span aria-hidden="true" key={i} className={i%b<a?(Math.floor(i/b)<c?'area-taken':'area-original'):'area-outside'}/>)}</div>
  <p className="area-legend"><span><i className="area-original"/>青＋緑：もとの量</span><span><i className="area-taken"/>緑：取った量</span><span><i className="area-outside"/>白：使わない部分</span></p>
  <p>全体は{b}×{d}＝{b*d}マス。緑は{a}×{c}＝{a*c}マス。1マスが <MathFraction n={1} d={b*d}/> 枚なので、取った量は <MathFraction n={a*c} d={b*d}/> 枚です。</p>
 </VisualBox>;
}
export function PizzaModel({parts,taken}:{parts:number;taken:number}){
 return <svg className="course-pizza" viewBox="0 0 220 220" role="img" aria-label={`ピザを${parts}等分して${taken}切れ取った図`}>
  <circle cx="110" cy="110" r="96" fill="#fffdf7" stroke="#ccab79" strokeWidth="3"/>
  {Array.from({length:parts},(_,i)=>{const start=-Math.PI/2+i*2*Math.PI/parts,end=start+2*Math.PI/parts;const x=(t:number)=>110+92*Math.cos(t),y=(t:number)=>110+92*Math.sin(t);return <path key={i} d={`M110 110 L${x(start)} ${y(start)} A92 92 0 ${parts===1?1:0} 1 ${x(end)} ${y(end)} Z`} fill={i<taken?'#edcb7d':'#fffaf1'} stroke="#b99c70" strokeWidth="2"/>;})}
 </svg>;
}
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
export function DivisionModel({a,b,c,d}:{a:number;b:number;c:number;d:number}){
 const denominator=b*d/gcd(b,d),total=a*denominator/b,size=c*denominator/d;
 return <VisualBox title="同じ大きさのマスで、何杯分か数える">
  <p>1マスは <MathFraction n={1} d={denominator}/> L。上下のマスは同じ量です。</p>
  <p>ジュース全体：<FractionResult n={a} d={b}/> L（{total}マス）</p>
  <div className="division-cells" role="img" aria-label={`全体${total}マスを${size}マスずつに区切った図`}>{Array.from({length:total},(_,i)=><span aria-hidden="true" key={i} style={{background:Math.floor(i/size)%2?'#8baecc':'#6c9c7a',marginRight:(i+1)%size===0?8:0}}/>)}</div>
  <p>コップ1杯：<FractionResult n={c} d={d}/> L（{size}マス）</p><div className="division-cells" aria-hidden="true">{Array.from({length:size},(_,i)=><span key={i}/>)}</div>
  <p>色の区切り1つが1杯分。{total}÷{size}＝<FractionResult n={total} d={size}/> 杯分です。{total%size!==0&&<>満杯が{Math.floor(total/size)}杯、残りはコップ <FractionResult n={total%size} d={size}/> 杯分です。</>}</p>
 </VisualBox>;
}
export function SharingModel({n,d,people}:{n:number;d:number;people:number}){
 return <VisualBox title="同じ量ずつ分けると、1人分はいくら？">
  <p><FractionResult n={n} d={d}/> Lを{people}人で等しく分けます。</p><div className="share-people">{Array.from({length:people},(_,i)=><div key={i}><span aria-hidden="true">●</span><div className="juice-cup"/><small>{i+1}人目</small><strong><FractionResult n={n} d={d*people}/> L</strong></div>)}</div>
  <p>1人分を{people}人分集めると、もとの <FractionResult n={n} d={d}/> Lに戻ります。</p>
 </VisualBox>;
}
export function ChallengePicture(){
 return <VisualBox title="ジュース → 配る分 → コップ何杯分？"><div className="challenge-flow">
  <div><div className="juice-bottle" aria-hidden="true"/><strong><MathFraction n={3} d={4}/> L</strong></div><span aria-hidden="true">→</span>
  <div><strong>その <MathFraction n={2} d={3}/></strong><p>配る量は？ L</p></div><span aria-hidden="true">→</span>
  <div><div className="juice-cup" aria-hidden="true"/><strong>1杯 <MathFraction n={1} d={8}/> L</strong><p>？杯分</p></div>
 </div></VisualBox>;
}
