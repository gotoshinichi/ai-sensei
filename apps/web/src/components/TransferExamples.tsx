import ContentParagraph, {ContentLabel} from '@/components/ContentText';
import CalculationSteps from './CalculationSteps';
import MathText from './MathText';

export default function TransferExamples({multiply=false}:{multiply?:boolean}){
 const cases=multiply?[
  {title:'かけている3を、右辺ではわる3に',start:'3 × x = 12',operation:'両辺を3でわります。',both:'(3 × x) ÷ 3 = 12 ÷ 3',short:'x = 12 ÷ 3',answer:'x = 4',why:'左辺の「×3」と「÷3」が打ち消し合い、xだけになります。'},
  {title:'わっている2を、右辺ではかける2に',start:'x ÷ 2 = 3',operation:'両辺に2をかけます。',both:'(x ÷ 2) × 2 = 3 × 2',short:'x = 3 × 2',answer:'x = 6',why:'左辺の「÷2」と「×2」が打ち消し合い、xだけになります。'},
 ]:[
  {title:'左辺の＋3を、右辺では−3に',start:'x + 3 = 7',operation:'両辺から3をひきます。',both:'x + 3 − 3 = 7 − 3',short:'x = 7 − 3',answer:'x = 4',why:'左辺の＋3と−3が打ち消し合い、xだけになります。'},
  {title:'左辺の−2を、右辺では＋2に',start:'x − 2 = 4',operation:'両辺に2を足します。',both:'x − 2 + 2 = 4 + 2',short:'x = 4 + 2',answer:'x = 6',why:'左辺の−2と＋2が打ち消し合い、xだけになります。'},
 ];
 return <div>{cases.map(c=><section className="transfer-example" key={c.start}><h3><ContentLabel>{c.title}</ContentLabel></h3><p>① はじめの式</p><CalculationSteps inlineChain text={c.start}/><ContentParagraph>② {c.operation}</ContentParagraph><CalculationSteps inlineChain text={c.both}/><ContentParagraph math>{c.why}</ContentParagraph><p>③ 左辺を整理すると、右辺には逆の演算が残ります。</p><div className="formula-panel"><CalculationSteps inlineChain text={`${c.short}\n${c.answer}`}/></div><p>もとの式に答えを入れて、左辺と右辺が等しいか確かめましょう。</p></section>)}<ContentParagraph>{multiply?'かけ算・わり算では、片側全体に同じ逆の操作をします。例えば2×x＋3＝11では、先に両辺から3をひいて2×x＝8にしてから、両辺を2でわると考えやすくなります。':'＋3と−3が同じ数という意味ではありません。両辺から3をひいた結果、左辺の＋3がなくなり、右辺に−3が残るということです。'}</ContentParagraph></div>;
}
