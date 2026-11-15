import {formatNumber as f} from './mathContent';
type Point=[number,number];
const colors=['#eab56c','#83bca0','#80aaca','#c39bc8','#d9cb71','#83c8ce'];
const polygon=(ps:Point[])=>ps.map(p=>p.join(',')).join(' ');
export function Sector({center,from,to,r=25,color='#eab56c'}:{center:Point;from:Point;to:Point;r?:number;color?:string}) {
 let start=Math.atan2(from[1]-center[1],from[0]-center[0]),end=Math.atan2(to[1]-center[1],to[0]-center[0]);
 let delta=(end-start+Math.PI*2)%(Math.PI*2);if(delta>Math.PI){[start,end]=[end,start];delta=Math.PI*2-delta;}
 const a=[center[0]+r*Math.cos(start),center[1]+r*Math.sin(start)],b=[center[0]+r*Math.cos(start+delta),center[1]+r*Math.sin(start+delta)];
 return <path d={`M ${center} L ${a} A ${r} ${r} 0 0 1 ${b} Z`} fill={color} fillOpacity=".75" stroke="#4c695a" strokeWidth=".6"/>;
}
export function TriangleAngles({a,b}:{a:number;b:number}) {
 const h=1/(1/Math.tan(a*Math.PI/180)+1/Math.tan(b*Math.PI/180)),cx=h/Math.tan(a*Math.PI/180),lo=Math.min(0,cx),hi=Math.max(1,cx),s=Math.min(310/(hi-lo),150/h);
 const pts:Point[]=[[70-lo*s,220],[70+(1-lo)*s,220],[70+(cx-lo)*s,220-h*s]];
 const angles=[a,b,180-a-b];let accumulated=180;
 return <figure className="g5-diagram"><svg viewBox="0 0 480 410" role="img" aria-label={`三角形の角は${angles.join('度、')}度。三つの扇形を集めると180度`}>
  <text x="25" y="30" fontSize="23" fontWeight="bold">三角形の内角の和は180度</text>
  <polygon points={polygon(pts)} fill="#f6f8ee" stroke="#315743" strokeWidth="2"/>
  {pts.map((p,i)=><g key={i}><Sector center={p} from={pts[(i+1)%3]} to={pts[(i+2)%3]} color={colors[i]}/><text x={p[0]} y={i===2?p[1]-14:p[1]+25} textAnchor="middle" fontSize="18">{'ABC'[i]} {angles[i]}°</text></g>)}
  <line x1="120" y1="355" x2="360" y2="355" stroke="#315743" strokeWidth="2"/>
  {angles.map((angle,i)=>{const start=accumulated;accumulated+=angle;const x=240,y=355,r=77,at=(v:number)=>`${x+r*Math.cos(v*Math.PI/180)},${y+r*Math.sin(v*Math.PI/180)}`;return <path key={i} d={`M ${x},${y} L ${at(start)} A ${r} ${r} 0 0 1 ${at(accumulated)} Z`} fill={colors[i]} stroke="#315743"/>;})}
  <text x="240" y="392" textAnchor="middle" fontSize="21">{angles.join(' ＋ ')} ＝ 180°</text>
 </svg><figcaption>色の扇形は上と下で同じ角度です。三つをすき間なく並べると一直線の180度になります。</figcaption></figure>;
}
export function PolygonAngles({n}:{n:number}) {
 const ps:Point[]=Array.from({length:n},(_,i)=>[240+125*Math.cos(-Math.PI/2+i*2*Math.PI/n),170+125*Math.sin(-Math.PI/2+i*2*Math.PI/n)]);
 return <figure className="g5-diagram" data-triangle-count={n-2} data-diagonal-count={n-3}><svg viewBox="0 0 480 395" role="img" aria-label={`${n}角形の対角線${n-3}本、三角形${n-2}個、内角の和${180*(n-2)}度`}>
  {ps.slice(1,-1).map((p,i)=>{const tri=[ps[0],p,ps[i+2]];return <g key={i}><polygon points={polygon(tri)} fill={colors[i%colors.length]} fillOpacity=".45" stroke="#315743"/><text x={(tri[0][0]+tri[1][0]+tri[2][0])/3} y={(tri[0][1]+tri[1][1]+tri[2][1])/3} textAnchor="middle" fontSize="15">180°</text></g>;})}
  {ps.slice(2,-1).map((p,i)=><line key={i} x1={ps[0][0]} y1={ps[0][1]} x2={p[0]} y2={p[1]} stroke="#315743" strokeDasharray="5 4" strokeWidth="2"/>)}
  {ps.map((p,i)=><g key={i}><Sector center={p} from={ps[(i+n-1)%n]} to={ps[(i+1)%n]} r={20} color={colors[i%colors.length]}/><text x={240+(p[0]-240)*1.2} y={170+(p[1]-170)*1.17+5} textAnchor="middle">{i===0?'A':String.fromCharCode(65+i)}{n===4?' 90°':''}</text></g>)}
  {n===4&&<><text x="210" y="83" textAnchor="end">45°</text><text x="265" y="83">45°</text><text x="210" y="270" textAnchor="end">45°</text><text x="265" y="270">45°</text></>}
  <text x="25" y="347" fontSize="19">対角線：{n} − 3 ＝ {n-3}本 ／ 三角形：{n-2}個</text>
  <text x="25" y="380" fontSize="22">180 × ({n} − 2) ＝ {180*(n-2)}度</text>
 </svg><figcaption>{n===4?'図は正方形の例です。1本の対角線で、45°・90°・45°の三角形二つに分けています。':'図は正多角形の例です。へこみのない多角形なら、辺の長さがそろっていなくても同じように分けられます。'}対角線の本数より、三角形の個数は1個多くなります。</figcaption></figure>;
}
export function CircleBounds({diameter=10}:{diameter?:number}) {
 const r=88,cx=240,cy=145,hex:Point[]=Array.from({length:6},(_,i)=>[cx+r*Math.cos(i*Math.PI/3),cy+r*Math.sin(i*Math.PI/3)]);
 return <figure className="g5-diagram"><svg viewBox="0 0 480 385" role="img" aria-label="円に内接する正六角形と外接する正方形。直径の3倍より円周は長く4倍より短い">
  <rect x={cx-r} y={cy-r} width={2*r} height={2*r} fill="#fff7df" stroke="#a87929" strokeWidth="3"/>
  <circle cx={cx} cy={cy} r={r} fill="white" stroke="#397aa0" strokeWidth="3"/>
  <polygon points={polygon(hex)} fill="#e4f2e9" stroke="#387652" strokeWidth="2"/>
  {hex.map((p,i)=><line key={i} x1={cx} y1={cy} x2={p[0]} y2={p[1]} stroke="#82b29a"/>)}
  <text x="240" y="38" textAnchor="middle">正方形の一辺＝直径{diameter}cm</text>
  <text x="240" y="140" textAnchor="middle">半径{f(diameter/2)}cm</text>
  <text x="240" y="270" textAnchor="middle">正六角形の一辺＝半径</text>
  <text x="25" y="307" fill="#387652">内側：半径 × 6 ＝ 直径 × 3 ＝ {diameter*3}cm</text>
  <text x="25" y="339" fill="#a87929">外側：直径 × 4 ＝ {diameter*4}cm</text>
  <text x="25" y="375" fontSize="22">3 ＜ 円周 ÷ 直径 ＜ 4</text>
 </svg><figcaption>正六角形の直線の辺より、その外側の円の弧は長くなります。一方、円は正方形の角を回る道より内側を通ります。円周は{diameter*3}cmより長く{diameter*4}cmより短いと見当が付きます。この比較だけで3.14まで決まるわけではありません。</figcaption></figure>;
}
