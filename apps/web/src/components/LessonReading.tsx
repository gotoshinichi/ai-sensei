import {units} from '@/lib/course';
import {FrequencyView} from './LearningCharts';

export default function LessonReading({unit}:{unit:number}) {
  const lesson=units[unit].reading;
  if(!lesson) return null;
  return <div className="expanded-reading">
    <ol className="reading-steps">{lesson.steps.map((step,i)=><li key={i}><span>{i+1}</span><p>{step}</p></li>)}</ol>
    {lesson.formulas.map((formula,i)=><div className="formula-panel" key={i}><span>{formula.label}</span><strong>{formula.expression}</strong><p>{formula.example}</p><small>{formula.note}</small></div>)}
    {unit===3&&<div className="median-reading-example"><p>たとえば、9、2、6、4、4を小さい順にすると…</p><div className="ordered-values">{[2,4,4,6,9].map((n,i)=><div key={i} className={i===2?'is-middle':''}><small>{i+1}番目</small><strong>{n}</strong><span>{i===2?'中央値':' '}</span></div>)}</div><p>同じ「4」も別々のデータ。5個のうち、3番目の4が中央値です。</p></div>}
    {unit>=6&&unit<=7&&<FrequencyView values={[2,4,4,6,9]} showHistogram={unit===7}/>}
    <div className="reading-takeaway"><b>ここを覚えよう</b><p>{lesson.takeaway}</p></div>
  </div>;
}
