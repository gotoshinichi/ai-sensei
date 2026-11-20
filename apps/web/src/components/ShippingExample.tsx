import ContentParagraph from '@/components/ContentText';
import MathText from './MathText';
import CalculationSteps from './CalculationSteps';
export default function ShippingExample({n=5}:{n?:number}){
 return <><ContentParagraph math>{"xは買うノートの冊数、yは送料を含めた代金（円）です。"}</ContentParagraph><div className="formula-panel"><CalculationSteps inlineChain text="y ＝ 120 × x + 80"/></div><ContentParagraph>xに{n}を代入します。</ContentParagraph><div className="formula-panel"><CalculationSteps inlineChain text={`y ＝ 120 × ${n} + 80`}/><CalculationSteps inlineChain text={`＝ ${120*n+80}`}/></div><ContentParagraph className="reading-takeaway"><strong>答え　{120*n+80}円</strong></ContentParagraph></>;
}
