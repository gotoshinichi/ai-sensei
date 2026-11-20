import ContentParagraph from '@/components/ContentText';
import {formatNumber, type Grade5Lab} from './mathContent';

/** Keep 3, 2, 4 in the same columns so only the decimal-point position changes. */
export default function DecimalShiftDiagram({lab,n}:{lab:Grade5Lab;n:number}) {
 const before=310,after=before+n*76,result=formatNumber(lab.a*10**n);
 const direction=n>0?'右':n<0?'左':'';
 const description=n===0?'もとの324です。小数点は4のすぐ右にあります。':n>0?'324の10倍は3240。小数点を右へ一つ動かし、空いた位に0を補います。':'324の1/10倍は32.4。小数点を左へ一つ動かすと、2と4の間に来ます。';
 return <figure className="g5-diagram g5-decimal-shift" data-decimal-shift={n}>
  <svg viewBox="0 0 460 300" role="img" aria-label={description}>
   <text x="24" y="28" fontSize="19">もとの数：324</text>
   {[158,234,310,386].map(x=><line key={x} x1={x} x2={x} y1="55" y2="254" stroke="#dbe5d5" strokeDasharray="4 5"/>)}
   {[90,235].map((y,row)=><g key={y}>
    {['3','2','4','0'].map((digit,i)=><g key={i}>
     <rect x={102+i*76} y={y-34} width="48" height="48" rx="8" fill={i===3?'#fff5df':'#edf4ee'} stroke={i===3?'#d5b66d':'#b4cbbb'} strokeDasharray={i===3&&(row===0||n!==1)?'4 3':undefined}/>
     <text x={126+i*76} y={y+3} textAnchor="middle" fontSize="32" fill={i===3&&(row===0||n!==1)?'#8c8069':'#244b3a'}>{digit}</text>
    </g>)}
    <circle data-decimal-point={row===0?'before':'after'} cx={row===0?before:after} cy={y+5} r="7" fill="#b93854"/>
   </g>)}
   {n!==0?<g>
    <line x1={before} x2={after} y1="142" y2="142" stroke="#b93854" strokeWidth="4"/>
    <path d={`M ${after-n*10} 135 L ${after} 142 L ${after-n*10} 149`} fill="none" stroke="#b93854" strokeWidth="3"/>
    <text x="24" y="137" fontSize="19">{n>0?'10倍':'1/10倍'}</text>
    <text x="24" y="165" fontSize="19">小数点を{direction}へ一つ</text>
   </g>:<text x="24" y="155" fontSize="19">小数点の位置は、そのまま</text>}
   <text x="24" y="192" fontSize="19">{n===0?'もとの数':n>0?'10倍した数':'1/10倍した数'}</text>
   <text x="24" y="283" fontSize="22" fontWeight="bold">答え：{result}</text>
  </svg>
  <figcaption>{description} 図では数字の並びを固定して、小数点の位置を比べています。薄い0は位を確かめるための補助です。整数の終わりの小数点や、小数部分の最後の0は、ふつうは書きません。</figcaption>
 </figure>;
}

export function DecimalShiftReading({lab}:{lab:Grade5Lab}) {
 return <section><h3>10倍：小数点は右へ一つ</h3><DecimalShiftDiagram lab={lab} n={1}/>
  <p>3は百の位から千の位へ、2は十の位から百の位へ、4は一の位から十の位へ移り、どの数字も表す大きさが10倍になります。一の位を0で補うので3240です。</p>
  <h3>1/10倍：小数点は左へ一つ</h3><DecimalShiftDiagram lab={lab} n={-1}/>
  <p>3は百の位から十の位へ、2は十の位から一の位へ、4は一の位から1/10の位へ移ります。4が表す大きさは0.4になるので、答えは32.4です。</p>
  <ContentParagraph><strong>10倍は右へ一つ、1/10倍は左へ一つ。</strong>数字の順番は変えません。10倍した数はもとより大きく、1/10倍した数はもとより小さくなります。</ContentParagraph>
 </section>;
}
