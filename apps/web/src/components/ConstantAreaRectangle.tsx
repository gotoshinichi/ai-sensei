import ContentParagraph from '@/components/ContentText';
import CalculationSteps from './CalculationSteps';
export default function ConstantAreaRectangle({width}:{width:number}){
 const height=12/width;
 return <figure className="constant-area"><figcaption>形が変わっても、面積は12 cm²</figcaption><svg viewBox="0 0 410 390" role="img" aria-label={`面積12平方センチメートルの長方形。横${width}センチメートル、縦${Number(height.toFixed(2))}センチメートル。1目盛りは1センチメートル。`}>
 {[0,1,2,3,4,5,6,7,8,9,10,11,12].map(v=><g key={v}><line x1={50+v*24} x2={50+v*24} y1="35" y2="323" stroke="#e1e9e3"/><line x1="50" x2="338" y1={323-v*24} y2={323-v*24} stroke="#e1e9e3"/><text x={50+v*24} y="345" fontSize="11" textAnchor="middle">{v}</text><text x="30" y={327-v*24} fontSize="11">{v}</text></g>)}
 <rect x="50" y={323-height*24} width={width*24} height={height*24} fill="#8fc4b2" fillOpacity=".75" stroke="#28744f" strokeWidth="3"/><text x="55" y="20" fontSize="14">縦（cm）</text><text x="280" y="375" fontSize="14">横（cm）</text></svg><ContentParagraph>横{width} cm ／ 縦{Number(height.toFixed(2))} cm{!Number.isInteger(height*100)&&'（縦は小数第2位までの概数）'}。方眼の1目盛りは1 cmです。</ContentParagraph><CalculationSteps inlineChain text={`横 × 縦 = 12`}/><p>横を2倍に広げるなら、縦を半分にすると面積が変わりません。</p></figure>;
}
