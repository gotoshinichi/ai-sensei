'use client';
import ContentParagraph from '@/components/ContentText';

import {useState} from 'react';
import CalculationSteps from './CalculationSteps';
import PiWave from './PiWave';
import {polygonPiBounds,regularVertices} from '../lib/piExploration';
const points=(n:number,r:number,offset?:number)=>regularVertices(n,r,170,150,offset).map(p=>p.join(',')).join(' ');
export function PiPolygon({kind,sides=6}:{kind:'square'|'hexagon'|'refine';sides?:number}){
 return <svg viewBox="0 0 340 310" role="img" aria-label={kind==='square'?'円に外接する正方形。1辺は直径。正方形の周りは直径の4倍。':kind==='hexagon'?'円に内接する正六角形。中心から6つの正三角形に分かれ、1辺は半径。周りは直径の3倍。':`円の内側と外側の正${sides}角形。緑が内側、茶色が外側。`}>
 {kind==='square'?<rect x="70" y="50" width="200" height="200" fill="#f5ead8" stroke="#996226" strokeWidth="3"/>:kind==='refine'?<polygon points={points(sides,100/Math.cos(Math.PI/sides),-Math.PI/2+Math.PI/sides)} fill="#f5ead8" stroke="#996226" strokeWidth="2"/>:null}
 <circle cx="170" cy="150" r="100" fill="white" stroke="#366781" strokeWidth="3"/>
 {kind!=='square'&&<polygon points={points(kind==='hexagon'?6:sides,100)} fill="#d6eadb" fillOpacity=".65" stroke="#36765a" strokeWidth="2"/>}
 {kind==='hexagon'&&<>{regularVertices(6,100).map(([x,y],i)=><line key={i} x1="170" y1="150" x2={x} y2={y} stroke="#739981"/>)}<polygon points="170,150 170,50 256.6025,100" fill="#e5c786" fillOpacity=".6"/><text x="183" y="121" fontSize="15">60°</text><text x="125" y="95" fontSize="16">半径</text><text x="223" y="69" fontSize="16">半径</text></>}
 {kind==='square'&&<><line x1="70" x2="270" y1="150" y2="150" stroke="#366781" strokeWidth="2"/><text x="170" y="140" textAnchor="middle">直径</text><text x="170" y="37" textAnchor="middle">1辺 ＝ 直径</text></>}
 <circle cx="170" cy="150" r="3" fill="#264b3b"/><text x="170" y="293" textAnchor="middle" fontSize="17">{kind==='square'?'外側：直径 × 4':kind==='hexagon'?'内側：半径 × 6 ＝ 直径 × 3':`内側・外側とも、正${sides}角形`}</text></svg>;
}
export default function PiLesson({interactive=false}:{interactive?:boolean}){
 const [diameter,setDiameter]=useState(10),[sides,setSides]=useState(6),[advanced,setAdvanced]=useState(false);
 const bounds=polygonPiBounds(sides),lo=(Math.floor((bounds.lower+1e-10)*100000)/100000).toFixed(5),hi=(Math.ceil((bounds.upper-1e-10)*100000)/100000).toFixed(5);
 return <section className="fraction-area circle-visual pi-lesson"><h3>① なぜ、円周は直径の4倍より短い？</h3>{interactive&&<label>円の直径<select value={diameter} onChange={e=>setDiameter(Number(e.target.value))}>{[2,4,10,20].map(d=><option key={d} value={d}>{d} cm</option>)}</select></label>}
 <PiPolygon kind="square"/><p>円がぴったり入る正方形を描きます。縦も横も直径と同じ長さです。正方形の周りは、直径を4本足した長さになります。</p><CalculationSteps inlineChain text={`正方形の周り ＝ ${diameter} × 4 ＝ ${diameter*4}`}/><p>正方形の周りに輪ゴムをかけ、角を内側へ削って円に近づけると、周りの道のりは短くなります。凸な図形では、内側を囲む輪のほうが外側を囲む輪より短いことを使います。</p><ContentParagraph className="reading-takeaway">円周 ＜ 直径 × 4<br/>この円の円周は{diameter*4} cmより短い</ContentParagraph>
 <h3>② なぜ、円周は直径の3倍より長い？</h3><PiPolygon kind="hexagon"/><p>円周上に等間隔に6つの点を取り、正六角形を描きます。中心と頂点を結ぶと、中心の角が360°÷6＝60°の三角形が6つできます。2辺が半径で等しく、残りの角も60°なので、すべての辺が等しい正三角形です。</p><p>そのため正六角形の1辺は半径と同じ。周りは「半径×6」、つまり「直径×3」です。隣り合う頂点を結ぶ直線より、その間の円弧のほうが長いので、円周は正六角形の周りより長くなります。</p><CalculationSteps inlineChain text={`正六角形の周り ＝ ${diameter/2} × 6 ＝ ${diameter*3}`}/><ContentParagraph className="reading-takeaway">直径 × 3 ＜ 円周 ＜ 直径 × 4<br/>{diameter*3} cm ＜ 円周 ＜ {diameter*4} cm<br/>円周を直径でわると、3より大きく4より小さい</ContentParagraph>
 <h3>③ 辺を増やして、もっとせまくはさもう</h3><p>今度は内側と外側に同じ辺の数の正多角形を描きます。内側は頂点が円に接し、外側は各辺が円に接します。6角形、12角形、24角形…と辺を倍にすると、どちらも円に近づきます。</p>{interactive&&<label>正多角形の辺の数<select value={sides} onChange={e=>setSides(Number(e.target.value))}>{[6,12,24,48,96,192,384].map(n=><option key={n} value={n}>{n}本</option>)}</select></label>}
 <PiPolygon kind="refine" sides={sides}/><p>緑：内側の周り ＜ 青：円周 ＜ 茶色：外側の周り</p><p>それぞれの周りを直径でわると、円の大きさによらず比較できます。</p><div className="reading-takeaway" aria-live="polite"><strong>{lo} ＜ 円周 ÷ 直径 ＜ {hi}</strong><ContentParagraph>正{sides}角形で挟んだ範囲。下限は小さめ、上限は大きめに丸めて表示しています。</ContentParagraph></div>
 <div className="inquiry-table-wrap"><table className="inquiry-table"><caption>辺を増やすと、円周率を挟む範囲がせまくなる</caption><thead><tr><th scope="col">辺の数</th><th scope="col">内側の周り ÷ 直径（約）</th><th scope="col">外側の周り ÷ 直径（約）</th></tr></thead><tbody>{[6,12,24,48,96,192,384].map(n=>{const b=polygonPiBounds(n);return <tr key={n}><th scope="row">{n}</th><td>{b.lower.toFixed(5)}</td><td>{b.upper.toFixed(5)}</td></tr>})}</tbody></table></div><p>96角形の2つの数は、どちらも小数第2位まで四捨五入すると3.14です。だから円周率も、この位までなら3.14と近似できます。ただし、辺を増やして近づく先は3.14ちょうどではありません。</p><p className="source-note">辺の長さの詳しい計算は、平方根や三角比を学んだ後につながる内容です。今は「内側と外側から挟み、範囲をせまくする」という方法を見てみましょう。画面の数値はコンピューターによる近似計算です。</p>
 <h3>④ 円周率はπ（パイ）。3.14は近似値</h3><p>円周を直径でわった一定の数を円周率といい、記号πで表します。どの円も拡大・縮小した同じ形なので、円周と直径は同じ倍率で変わり、その比は変わりません。</p><CalculationSteps inlineChain text={'円周 ÷ 直径 ＝ π\n円周 ＝ 直径 × π'}/><ContentParagraph className="reading-takeaway">π ＝ 3.1415926535…<br/>π ≈ 3.14（≈ は「およそ等しい」）</ContentParagraph><p>πの小数は終わらず、同じ並びの繰り返しにもなりません。有限けたの小数や、整数同士の分数では正確に表せない数です。この性質は、多角形の表を眺めるだけで証明できるものではありません。</p><p>「π」という記号は正確な値を表せます。たとえば直径10 cmの円周は正確には10π cmで、πを3.14として計算すると約31.4 cmです。この教材の面積計算は、問題文の指定どおり3.14を使います。</p><p>次のUnitでは、この円周率を使って、円を切り分けた図から面積の公式を導きます。</p>
 {interactive?<><button type="button" className="secondary" aria-expanded={advanced} onClick={()=>setAdvanced(v=>!v)}>{advanced?'参考コーナーを閉じる':'参考：円・波・バーゼル問題を開く'}</button>{advanced&&<PiWave/>}</>:<p>「さわってみよう」では、辺の数を変えられます。さらに参考コーナーで、円を回る点から生まれる波とバーゼル問題を見られます。</p>}
 <ContentParagraph className="source-note">参考：<a href="https://openstax.org/books/contemporary-mathematics/pages/10-4-polygons-perimeter-and-circumference" target="_blank" rel="noreferrer">OpenStax：多角形の周りと円周</a>。図と文章は本教材で作成しています。</ContentParagraph></section>;
}
