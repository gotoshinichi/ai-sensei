import ContentParagraph, {ContentLabel} from '@/components/ContentText';
import {gcd, labResult, type Grade5Lab} from './mathContent';

function Balls({count,color,y}:{count:number;color:'red'|'blue';y:number}) {
 return <g>{Array.from({length:count},(_,i)=><circle key={i} data-ball-color={color} cx={28+i%6*20} cy={y+Math.floor(i/6)*19} r="7" fill={color==='red'?'#ce5059':'#377ec0'} stroke={color==='red'?'#91313b':'#245480'}/>)}</g>;
}

/** Every ball is drawn once: inside an equal bag or outside as a remainder. */
export default function DivisorDiagram({lab,n}:{lab:Grade5Lab;n:number}) {
 const red=Math.floor(lab.a/n),blue=Math.floor(lab.b/n),redLeft=lab.a%n,blueLeft=lab.b%n;
 return <figure className="g5-diagram g5-bags" data-bag-scenario={n}>
  <ContentParagraph><strong>{n}袋に分ける</strong> — 赤玉{lab.a}個・青玉{lab.b}個</ContentParagraph>
  <div className="g5-bag-grid">{Array.from({length:n},(_,i)=><div className="g5-bag" key={i} data-equal-bag>
   <svg viewBox="0 0 160 220" role="img" aria-label={`${i+1}袋目：赤玉${red}個、青玉${blue}個`}>
    <path d="M 48 35 Q 48 6 80 6 Q 112 6 112 35 M 12 35 L 148 35 L 154 203 Q 154 215 140 215 L 20 215 Q 6 215 6 203 Z" fill="#faf7ef" stroke="#9e8b67" strokeWidth="2"/>
    <text x="80" y="30" textAnchor="middle">{i+1}袋目</text>
    <text x="20" y="57">赤：{red}個</text><Balls count={red} color="red" y={73}/>
    <text x="20" y="126">青：{blue}個</text><Balls count={blue} color="blue" y={145}/>
   </svg>
  </div>)}</div>
  <div className="g5-bag-remainder" data-remainder>
   <ContentParagraph><strong>袋に入らず余った玉</strong>：赤{redLeft}個・青{blueLeft}個</ContentParagraph>
   {redLeft+blueLeft===0?<p>余りはありません。両方とも、同じ内容の袋に分けられました。</p>:<>
    <svg viewBox="0 0 160 180" role="img" aria-label={`余り：赤玉${redLeft}個、青玉${blueLeft}個`}>
     <text x="20" y="20">赤：{redLeft}個</text><Balls count={redLeft} color="red" y={38}/>
     <text x="20" y="102">青：{blueLeft}個</text><Balls count={blueLeft} color="blue" y={121}/>
    </svg><p>この玉をどれかの袋だけに入れると、袋の中身が同じでなくなります。</p>
   </>}
  </div>
  <figcaption><ContentLabel>{labResult(lab,n).detail}</ContentLabel></figcaption>
 </figure>;
}

export function DivisorReading({lab}:{lab:Grade5Lab}) {
 const divisors=(v:number)=>Array.from({length:v},(_,i)=>i+1).filter(n=>v%n===0);
 const common=divisors(lab.a).filter(n=>lab.b%n===0);
 return <section className="g5-bag-comparison"><h3>袋の数を変えて、玉の分かれ方を比べよう</h3>
  <p>どの袋にも、赤玉を同じ個数ずつ、青玉も同じ個数ずつ入れます。玉を割ったり、捨てたりせず、全部使えるかを見ましょう。</p>
  {[2,3,4,6,5].map(n=><section key={n}><h4>{n}袋の場合{n===4?'：青玉が余る':n===5?'：赤玉も青玉も余る':''}</h4><DivisorDiagram lab={lab} n={n}/></section>)}
  <h3>公約数の中で、いちばん大きい数は？</h3>
  <ContentParagraph>{lab.a}の約数：{divisors(lab.a).join('、')}。<br/>{lab.b}の約数：{divisors(lab.b).join('、')}。</ContentParagraph>
  <ContentParagraph>共通する約数は{common.join('、')}です。1袋に全部入れる場合も、余りなく分けられるので1は公約数です。</ContentParagraph>
  <ContentParagraph><strong>公約数のうち、いちばん大きい数を最大公約数といいます。<ContentLabel>{lab.a}</ContentLabel>と<ContentLabel>{lab.b}</ContentLabel>の最大公約数は{gcd(lab.a,lab.b)}です。</strong>これは、余りなく同じ中身に分けられる袋の数が、最大で{gcd(lab.a,lab.b)}袋という意味です。1袋の玉の個数のことではありません。</ContentParagraph>
 </section>;
}
