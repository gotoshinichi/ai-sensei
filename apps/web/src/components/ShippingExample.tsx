import MathText from './MathText';
import CalculationSteps from './CalculationSteps';
export default function ShippingExample({n=5}:{n?:number}){
 return <><p><MathText text={"xは買うノートの冊数、yは送料を含めた代金（円）です。"}/></p><div className="formula-panel"><CalculationSteps inlineChain text="y ＝ 120 × x + 80"/></div><p>xに{n}を代入します。</p><div className="formula-panel"><CalculationSteps inlineChain text={`y ＝ 120 × ${n} + 80`}/><CalculationSteps inlineChain text={`＝ ${120*n+80}`}/></div><p className="reading-takeaway"><strong>答え　{120*n+80}円</strong></p></>;
}
