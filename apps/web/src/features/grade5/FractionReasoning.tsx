function Strip({num,den,y,label,color='#82b29a'}:{num:number;den:number;y:number;label:string;color?:string}) {
 return <g><text x="30" y={y-12}>{label}</text>{Array.from({length:den},(_,i)=><rect key={i} x={30+i*400/den} y={y} width={400/den} height="30" fill={i<num?color:'white'} stroke="#315743" strokeWidth=".7"/>)}</g>;
}
export function FractionReasoning({kind,n}:{kind:string;n:number}) {
 const reduction=kind==='reduction',d=[1,2,3,6][n],den=12*n;
 return <figure className="g5-diagram"><svg viewBox="0 0 480 310" role="img" aria-label={reduction?`12/18の分母と分子を公約数${d}でわる。${12/d}/${18/d}になっても同じ長さ`:`2/3と3/4を公倍数${den}の分母にそろえる`}>
  <Strip num={reduction?12:8*n} den={reduction?18:den} y={70} label={reduction?'もとの12/18':`2/3 ＝ ${8*n}/${den}（分母・分子を${4*n}倍）`}/>
  <Strip num={reduction?12/d:9*n} den={reduction?18/d:den} y={180} label={reduction?`公約数${d}でまとめる：${12/d}/${18/d}`:`3/4 ＝ ${9*n}/${den}（分母・分子を${3*n}倍）`} color={reduction?'#82b29a':'#80aaca'}/>
  <text x="30" y="260">{reduction?'上下の色の長さは同じ。区切りをまとめただけ。':`同じ1/${den}の個数なので、大きさを比べられます。`}</text>
 </svg><figcaption>{reduction?`12 ÷ ${d} ＝ ${12/d}、18 ÷ ${d} ＝ ${18/d}。分子と分母の両方を同じ公約数でわります。`:`${den} ÷ 3 ＝ ${4*n}、${den} ÷ 4 ＝ ${3*n}。どちらの分母も整数倍で${den}にできるのは、公倍数だからです。最小公倍数は12です。`}</figcaption></figure>;
}
export function UnlikePieces({subtract=false}:{subtract?:boolean}) {
 return <figure className="g5-diagram"><svg viewBox="0 0 480 390" role="img" aria-label={subtract?'1/4と1/6の切れ端は大きさが違う。1/12にそろえて9個から2個を取る':'1/2と1/3の切れ端は大きさが違う。1/6にそろえて3個と2個を合わせる'}>
  <text x="25" y="28" fontSize="20">そのままでは、一つ分の大きさが違う</text>
  <Strip num={subtract?3:1} den={subtract?4:2} y={70} label={subtract?'3/4：一つ分は1/4':'1/2：一つ分は1/2'}/>
  <Strip num={1} den={subtract?6:3} y={140} label={subtract?'1/6：一つ分は1/6':'1/3：一つ分は1/3'} color="#80aaca"/>
  <text x="25" y="218" fontSize="19">最小公倍数{subtract?12:6}で、同じ一つ分にそろえる</text>
  {Array.from({length:subtract?12:6},(_,i)=>{const gone=subtract&&i>=7&&i<9;return <g key={i}><rect x={30+i*400/(subtract?12:6)} y="246" width={400/(subtract?12:6)} height="40" fill={subtract?(i<7?'#82b29a':gone?'#f2d4b0':'white'):(i<3?'#82b29a':i<5?'#80aaca':'white')} stroke="#315743"/>{gone&&<text x={30+(i+.5)*400/12} y="272" textAnchor="middle">×</text>}</g>;})}
  <text x="25" y="322" fontSize="19">{subtract?'9/12 − 2/12 ＝ 7/12':'3/6 ＋ 2/6 ＝ 5/6'}</text>
  <text x="25" y="360">{subtract?'同じ1/12を9個から2個取り去ります。':'同じ1/6を3個と2個、合わせて5個です。'}</text>
 </svg><figcaption>どの帯も全体の1の大きさは同じです。分母は一つ分の大きさを決めます。異なる大きさの切れ端をそのまま同じ1個として数えず、通分してから分子の個数を{ subtract?'引き':'足し'}ます。</figcaption></figure>;
}
