import ContentParagraph from '@/components/ContentText';
export function BalanceSketch({ld=2,rd=3,left='3個',right='？個',unit='目盛り',angle=0,rightDistanceLabel}:{ld?:number;rd?:number;left?:string;right?:string;unit?:string;angle?:number;rightDistanceLabel?:string}) {
 const scale=unit==='cm'?4:40,pivot=180,lx=pivot-ld*scale,rx=pivot+rd*scale;
 return <svg viewBox="0 0 440 235" role="img" aria-label={`支点から左${ld}${unit}に${left}、右${rightDistanceLabel||`${rd}${unit}`}に${right}。${angle?'左が下がった観察図':'水平に支えた模式図'}`}>
  <path d="M180 120 l-22 50 h44Z" fill="#6b96a3"/>
  <g transform={`rotate(${angle} 180 115)`}><path d="M15 115 H420" stroke="#957952" strokeWidth="8"/>
   <path d={`M${lx} 115 V65`} stroke="#597483" strokeWidth="2"/><rect x={lx-32} y="27" width="64" height="38" rx="5" fill="#e8bf72"/>
   <text x={lx} y="52" textAnchor="middle" fontSize="18">{left}</text>
   <path d={`M${rx} 49 v51 l-7-10 m7 10 l7-10`} fill="none" stroke="#367f96" strokeWidth="4"/><text x={rx} y="33" textAnchor="middle" fontSize="18">{right}</text>
  </g>
  <path d={`M${lx} 185 H180 M${lx} 180 v10 M180 180 v10 M180 210 H${rx} M${rx} 205 v10 M180 205 v10`} stroke="#668697" strokeWidth="2" fill="none"/>
  <text x={(lx+180)/2} y="178" textAnchor="middle" fontSize="17">{ld}{unit}</text><text x={(rx+180)/2} y="232" textAnchor="middle" fontSize="17">{rightDistanceLabel||`${rd}${unit}`}</text><text x="180" y="158" textAnchor="middle" fontSize="16">支点</text>
 </svg>;
}

export default function LeverQuestionFigure({id}:{id:string}){
 let graphic;
 if(id.startsWith('points')){
  const selected=id==='points-2'?340:id==='points-3'?85:210;
  graphic=<svg viewBox="0 0 440 220" role="img" aria-label="左に荷物、中央に棒を支える三角、右に手で押す場所。問いで注目する場所を輪で示す。"><path d="M210 120 l-25 60 h50Z" fill="#6e96a4"/><path d="M35 115 H405" stroke="#967951" strokeWidth="9"/><rect x="55" y="65" width="60" height="45" rx="5" fill="#e4ba70"/><text x="85" y="49" textAnchor="middle">荷物</text><path d="M340 40 v57 l-8-10 m8 10 l8-10" stroke="#367f96" strokeWidth="5" fill="none"/><text x="340" y="25" textAnchor="middle">手で押す</text><circle cx={selected} cy="120" r="26" fill="none" stroke="#b97f2b" strokeWidth="3" strokeDasharray="5 3"/><text x="210" y="210" textAnchor="middle">輪の場所の役割を考えよう</text></svg>;
 }else if(id.startsWith('tools')){
  graphic=<svg viewBox="0 0 440 250" role="img" aria-label="左に二枚の刃と紙、中央にねじ、右に持ち手があるはさみ。支点・力点・作用点は表示していない。"><rect x="120" y="80" width="40" height="80" fill="#f3e5ae"/><path d="M35 75 L300 175 M35 175 L300 75" stroke="#8da7b4" strokeWidth="14"/><ellipse cx="330" cy="75" rx="37" ry="22" fill="none" stroke="#438397" strokeWidth="10"/><ellipse cx="330" cy="175" rx="37" ry="22" fill="none" stroke="#438397" strokeWidth="10"/><circle cx="170" cy="125" r="12" fill="#e5b34c"/><path d="M170 140 V200" stroke="#8d774e"/><text x="170" y="225" textAnchor="middle">ねじ</text><text x="100" y="55" textAnchor="middle">紙を切る場所</text><text x="330" y="35" textAnchor="middle">持ち手</text><text x="40" y="215" textAnchor="middle">刃先</text></svg>;
 }else if(id.startsWith('distance')){
  graphic=<><BalanceSketch ld={10} rd={30} left="600g" right={id==='distance-3'?'？g相当':'押す力'} unit="cm"/>{id!=='distance-3'&&<ContentParagraph>{id==='distance-1'?'荷物の場所を固定し、押す場所をどこへ変える？':id==='distance-2'?'押す場所を固定し、荷物の場所をどこへ変える？':'支える場所と押す場所を、どう工夫する？'}</ContentParagraph>}</>;
 }else{
  const unknown=id==='balance-1'||id==='balance-4'||id==='balance-3';
  const ld=id==='balance-4'?1:2,rd=id==='balance-2'?2:3;
  graphic=<><BalanceSketch ld={ld} rd={rd} left={id==='balance-4'||id==='balance-2'||id==='explain-2'?'4個':'3個'} right={unknown?'？個':id==='explain-3'?'1個':'2個'} angle={id==='explain-2'?-10:0} rightDistanceLabel={id==='balance-4'?'？目盛り':undefined}/><ContentParagraph>{id==='balance-2'?'問題の条件：左の積は8、右の積は4。':id==='balance-4'?'右側の距離と個数は、選択肢の組合せに変えて考えます。':id==='balance-3'?'左右の距離や個数を変えたときの、共通の条件を考えましょう。':id==='explain-2'?'観察した結果：「左が下がった」。この文は何を述べていますか。':'おもり1個の重さはすべて同じです。右の矢印はおもりによる下向きの力を表します。'}</ContentParagraph></>;
 }
 return <figure className="combustion-visual lever-question-figure"><figcaption>問題の場面を図で確かめよう</figcaption>{graphic}</figure>;
}
