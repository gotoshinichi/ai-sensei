import {GlassWater} from 'lucide-react';

export default function RatioAmountCups({syrup,water}:{syrup:number|null;water:number}){
 return <div className="ratio-amount-cups">
  <p>コップ1個は1 mLを表します。赤はシロップ、青は水です。</p>
  {([{label:'シロップ',amount:syrup,color:'syrup'},{label:'水',amount:water,color:'water'}] as const).map(({label,amount,color})=><div key={color}>
   <strong>{label} {amount===null?'x':amount} mL</strong>
   {amount===null?<p className="ratio-unknown">？ 個分</p>:<div className={`ratio-amount-row ${color}`} role="img" aria-label={`${label}${amount} mL。コップ${Math.floor(amount)}個${amount%1?'と半分':''}分。`}>
    {Array.from({length:Math.ceil(amount)},(_,i)=><span className="ratio-amount-cup" key={i} aria-hidden="true">
     <GlassWater className="cup-outline"/>
     <GlassWater className="cup-fill" style={i>=Math.floor(amount)?{clipPath:'inset(50% 0 0 0)'}:undefined}/>
    </span>)}
   </div>}
  </div>)}
  {syrup!==null&&syrup%1!==0&&<p>半分だけ色がついたコップは0.5 mLです。</p>}
 </div>;
}
