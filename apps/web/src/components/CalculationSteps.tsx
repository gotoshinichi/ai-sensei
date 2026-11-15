import MathFraction from './MathFraction';
import MathText from './MathText';

/** Each operand is a flex item so operators align with the fraction bar. */
function FormulaRow({text}:{text:string}){
 return <span className="calculation-row">{text.split(/(\d+\/\d+)/g).filter(part=>part.trim()).map((part,i)=>{
  const fraction=part.match(/^(\d+)\/(\d+)$/);
  return fraction?<MathFraction key={i} n={fraction[1]} d={fraction[2]}/>:<span key={i}><MathText text={part.trim()}/></span>;
 })}</span>;
}
// Keep the optional legacy prop compatible; every equation now stays on one row.
export default function CalculationSteps({text}:{text:string;inlineChain?:boolean}){
 const groups=text.replace(/\\n/g,'\n').replace(/\n\s*(?=[=＝])/g,' ').split(/[。\n]+/).map(s=>s.trim()).filter(Boolean);
 return <span className="calculation-steps">{groups.map((group,g)=><span className="calculation-group" key={g}><FormulaRow text={group.replace(/\s*[=＝]\s*/g,' ＝ ')}/></span>)}</span>;
}
