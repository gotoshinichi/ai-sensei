import ContentParagraph from '@/components/ContentText';
import type {ReactNode} from 'react';
import {ContentInline} from './ContentText';
import MathText from './MathText';
import MathFraction,{FractionResult} from './MathFraction';

export function FractionText({text}:{text:string}){
 return <ContentInline text={text} math/>;
}
export function VisualBox({title,children}:{title:string;children:ReactNode}){
 return <figure className="fraction-area"><figcaption>{title}</figcaption>{children}</figure>;
}
export function AreaModel({a,b,c,d}:{a:number;b:number;c:number;d:number}){
 return <VisualBox title="板チョコ1枚を基準にする">
  <div className="area-grid chocolate-grid" style={{gridTemplateColumns:`repeat(${b},1fr)`}} role="img" aria-label={`全体${b*d}マス、もとの量${a*d}マス、取った量${a*c}マス`}>
   {Array.from({length:b*d},(_,i)=><span aria-hidden="true" key={i} className={i%b<a?(Math.floor(i/b)<c?'area-taken':'area-original'):'area-outside'}/>)}</div>
  <ContentParagraph className="area-legend chocolate-legend"><span><i className="area-original"/>茶色全体：もとの量</span><span><i className="area-taken"/>濃い茶色：取った量</span><span><i className="area-outside"/>薄い色：もとの量に含めない部分</span></ContentParagraph>
  <ContentParagraph>全体は{b}×{d}＝{b*d}マス。濃い茶色は{a}×{c}＝{a*c}マス。1マスが <MathFraction n={1} d={b*d}/> 枚なので、取った量は <MathFraction n={a*c} d={b*d}/> 枚です。</ContentParagraph>
 </VisualBox>;
}
export function ChocolateModel({parts,taken}:{parts:number;taken:number}){
 return <div className="area-grid chocolate-grid" style={{gridTemplateColumns:`repeat(${parts},1fr)`}} role="img" aria-label={`板チョコ1枚を${parts}等分して${taken}つ取った図`}>
  {Array.from({length:parts},(_,i)=><span aria-hidden="true" key={i} className={i<taken?'area-taken':'area-outside'}/>)}
 </div>;
}
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
export function DivisionModel({a,b,c,d}:{a:number;b:number;c:number;d:number}){
 const denominator=b*d/gcd(b,d),total=a*denominator/b,size=c*denominator/d;
 return <VisualBox title="同じ大きさのマスで、何杯分か数える">
  <ContentParagraph>1マスは <MathFraction n={1} d={denominator}/> L。上下のマスは同じ量です。</ContentParagraph>
  <ContentParagraph>ジュース全体：<FractionResult n={a} d={b}/> L（{total}マス）</ContentParagraph>
  <div className="division-cells" role="img" aria-label={`全体${total}マスを${size}マスずつに区切った図`}>{Array.from({length:total},(_,i)=><span aria-hidden="true" key={i} style={{background:Math.floor(i/size)%2?'#8baecc':'#6c9c7a',marginRight:(i+1)%size===0?8:0}}/>)}</div>
  <ContentParagraph>コップ1杯：<FractionResult n={c} d={d}/> L（{size}マス）</ContentParagraph><div className="division-cells" aria-hidden="true">{Array.from({length:size},(_,i)=><span key={i}/>)}</div>
  <ContentParagraph>色の区切り1つが1杯分。{total}÷{size}＝<FractionResult n={total} d={size}/> 杯分です。{total%size!==0&&<>満杯が{Math.floor(total/size)}杯、残りはコップ <FractionResult n={total%size} d={size}/> 杯分です。</>}</ContentParagraph>
 </VisualBox>;
}
export function SharingModel({n,d,people,divided=true}:{n:number;d:number;people:number;divided?:boolean}){
 const width=360,total=width*n/d,share=total/people;
 return <VisualBox title="まず全体の量を見て、同じ量ずつ分けよう">
  <ContentParagraph>もとの量は <FractionResult n={n} d={d}/> L。黒い外枠はいつも1 Lで、色のついた部分が分けるジュースです。</ContentParagraph>
  <svg viewBox={`0 0 520 ${divided?230+people*70:170}`} role="img" aria-label={`1 Lの枠のうち${d}分の${n} Lに色をつけた図。${divided?`${people}人に等しく分け、1人分は${d*people}分の${n} L。各人の枠も1 L。`:'まだ分けていません。'}`} style={{display:'block',width:'100%',maxWidth:650,margin:'16px auto'}}>
   <text x="285" y="24" textAnchor="middle" fontSize="18">分ける前：{n}/{d} L</text>
   <rect x="105" y="45" width={width} height="60" fill="#f3eee5"/>
   <rect x="105" y="45" width={total} height="60" fill="#d6a650"/>
   {Array.from({length:d-1},(_,i)=><line key={i} x1={105+width*(i+1)/d} x2={105+width*(i+1)/d} y1="45" y2="105" stroke="#8f7d5e" strokeDasharray="3 4"/>)}
   <rect x="105" y="45" width={width} height="60" fill="none" stroke="#374b42" strokeWidth="2"/>
   <text x="105" y="132" fontSize="16">0 L</text><text x="465" y="132" textAnchor="end" fontSize="16">1 L</text>
   {divided&&<>
    {Array.from({length:people-1},(_,i)=><line key={i} x1={105+share*(i+1)} x2={105+share*(i+1)} y1="43" y2="107" stroke="#245f7a" strokeWidth="3"/>)}
    <text x="285" y="166" textAnchor="middle" fontSize="17">色の部分を青い線で{people}等分 ↓</text>
    <text x="285" y="195" textAnchor="middle" fontSize="16">分けた後（どの黒い外枠も1 L）</text>
    {Array.from({length:people},(_,i)=><g key={i} transform={`translate(0 ${215+i*70})`}>
     <text x="88" y="24" textAnchor="end" fontSize="17">{i+1}人目</text>
     <rect x="105" y="0" width={width} height="35" fill="#f3eee5"/>
     <rect x="105" y="0" width={share} height="35" fill="#d6a650"/>
     <rect x="105" y="0" width={width} height="35" fill="none" stroke="#374b42" strokeWidth="2"/>
     <text x="285" y="57" textAnchor="middle" fontSize="16">{n}/{d*people} L</text>
    </g>)}
   </>}
  </svg>
  {divided?<><ContentParagraph>1人分は <FractionResult n={n} d={d*people}/> Lです。人数分の色の部分を集めると、上のもとの量と同じ長さになります。</ContentParagraph><ContentParagraph>1 L全部を{people}等分するのではなく、もとの <FractionResult n={n} d={d}/> Lを{people}等分しています。</ContentParagraph></>:<p>まず色の部分の長さを比べてみよう。量を変えても、黒い外枠の1 Lの大きさは変わりません。</p>}
 </VisualBox>;
}
export function ChallengePicture(){
 return <VisualBox title="ジュース → 配る分 → コップ何杯分？"><div className="challenge-flow">
  <div><div className="juice-bottle" aria-hidden="true"/><strong><MathFraction n={3} d={4}/> L</strong></div><span aria-hidden="true">→</span>
  <div><strong>その <MathFraction n={2} d={3}/></strong><p>配る量は？ L</p></div><span aria-hidden="true">→</span>
  <div><div className="juice-cup" aria-hidden="true"/><strong>1杯 <MathFraction n={1} d={8}/> L</strong><p>？杯分</p></div>
 </div></VisualBox>;
}
