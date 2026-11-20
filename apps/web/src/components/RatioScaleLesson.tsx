'use client';
import ContentParagraph from '@/components/ContentText';
import MathText from './MathText';
import {useState} from 'react';
import MathFraction,{Equation,FractionResult} from './MathFraction';
import RatioAmountCups from './RatioAmountCups';
export default function RatioScaleLesson({interactive=false}:{interactive?:boolean}){
 const [amount,setAmount]=useState(5);
 return <figure className="fraction-area"><figcaption>対応する量を、同じ倍率にしよう</figcaption>{interactive&&<label>変えたあとのシロップ（mL）：{amount}<input type="range" min="5" max="20" step="5" value={amount} onChange={e=>setAmount(Number(e.target.value))}/></label>}<div className="ratio-picture-pair"><div><h3>もとの飲み物</h3><RatioAmountCups syrup={10} water={4}/></div><div><h3>同じ混ぜる割合で作る</h3><RatioAmountCups syrup={amount} water={4*amount/10}/></div></div><Equation><span>10：4 ＝ {amount}：x</span></Equation><h3>1 シロップどうしで倍率を求める</h3><ContentParagraph>10 mLが{amount} mLになりました。あとの量を、もとの量でわります。</ContentParagraph><Equation><span>{amount} ÷ 10 ＝</span><MathFraction n={amount} d={10}/><span>＝</span><FractionResult n={amount} d={10}/></Equation><h3>2 水にも同じ倍率をかける</h3><p>シロップだけでなく、水も同じ倍率にすると混ぜる割合が保たれます。</p><Equation><span><MathText text={"x ＝ 4 ×"}/></span><MathFraction n={amount} d={10}/></Equation><Equation><span>＝</span><FractionResult n={4*amount} d={10}/></Equation><ContentParagraph>答え　水{4*amount/10} mL</ContentParagraph><ContentParagraph>4×{amount}/10は、4×{amount}÷10と同じ計算です。分母の10はもとのシロップ、分子の{amount}はあとのシロップです。</ContentParagraph><h3>3 比が等しいか確かめる</h3><Equation><MathFraction n={10} d={4}/><span>＝</span><FractionResult n={10} d={4}/></Equation><Equation><MathFraction n={amount} d={4*amount/10}/><span>＝</span><FractionResult n={10} d={4}/></Equation><p>シロップ÷水が同じなので、同じ混ぜる割合です。</p></figure>;
}
