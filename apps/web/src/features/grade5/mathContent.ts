import raw from '../../../../../content/courses/math-grade5/math-grade5/v1/courses.json';
export type Grade5Course = typeof raw[number];
export type Grade5Unit = Grade5Course['units'][number];
export type Grade5Lab = Grade5Unit['lab'];
export type Grade5Question = Grade5Unit['questions'][number] & {expression?: string; expressionOptions?: string[]};
export const grade5Courses: Grade5Course[] = raw;
export const grade5Domains = ['A 数と計算', 'B 図形', 'C 変化と関係', 'D データの活用'];
export const grade5Course = (topic: string) => grade5Courses.find(c => c.topic === topic);
export const formatNumber = (n: number) => Number(n.toFixed(6)).toString();
export function gcd(a: number, b: number): number {return b ? gcd(b, a % b) : a;}
export function fraction(a: number, b: number) {const g = gcd(a,b); return b/g === 1 ? String(a/g) : `${a/g}/${b/g}`;}
export function multiplicationPlan(a:number,b:number) {
  const places=(v:number)=>(formatNumber(v).split('.')[1]||'').length;
  const leftScale=10**places(a),rightScale=10**places(b);
  const left=Math.round(a*leftScale),right=Math.round(b*rightScale);
  return {left,right,leftScale,rightScale,scale:leftScale*rightScale,product:left*right,answer:formatNumber(a*b)};
}
export const divisionCases=[[3.6,0.6],[24,0.2],[5.4,2],[3.6,0.06],[2.52,0.6]];
export function divisionPlan(a:number,b:number):number[][] {
 const rows=[[a,b]];
 while(!Number.isInteger(b)){a=Number((a*10).toFixed(8));b=Number((b*10).toFixed(8));rows.push([a,b]);}
 return rows;
}
export function labResult(lab: Grade5Lab, n: number) {
  const {a,b,kind} = lab, f = formatNumber;
  switch (kind) {
    case 'parity': return {formula:`${n} ÷ 2 = ${Math.floor(n/2)} 余り ${n%2}`, detail: n%2 ? '1個余るので奇数です。' : '余りがないので偶数です。0も偶数に含まれます。'};
    case 'multiples': {
      const times=(period:number)=>Array.from({length:Math.floor(n/period)},(_,i)=>period*(i+1));
      const least=a*b/gcd(a,b),common=times(least);
      return {formula:'',detail:`${n}分後まで進めました。${a}分ごとのベル：${times(a).join('、')||'まだありません'}${n>=a?'分後':''}。${b}分ごとのベル：${times(b).join('、')||'まだありません'}${n>=b?'分後':''}。${common.length?`${common.join('、')}分後に同時に鳴ります。${common.join('、')}は${a}と${b}の公倍数です。0分より後で最初に重なるのは${least}分後なので、最小公倍数は${least}です。`:'0分より後では、まだ同時に鳴っていません。時間を進めて探しましょう。'}0分は出発点として、ここで探す倍数には含めません。`};
    }
    case 'divisors': return {formula:`${a} ÷ ${n} = ${Math.floor(a/n)} 余り ${a%n}\n${b} ÷ ${n} = ${Math.floor(b/n)} 余り ${b%n}`, detail:`${n}袋のそれぞれに赤${Math.floor(a/n)}個・青${Math.floor(b/n)}個入り、余りは赤${a%n}個・青${b%n}個です。${a%n===0&&b%n===0?`${n}は${a}も${b}もわり切るので、公約数です。${n===gcd(a,b)?`公約数の中で最大なので、最大公約数は${n}です。`:'もっと多い袋の数でも、余りなく分けられるか確かめましょう。'}`:`${a%n===0?`${n}は${a}の約数ですが、${b}の約数ではありません。`:b%n===0?`${n}は${b}の約数ですが、${a}の約数ではありません。`:`${n}は${a}も${b}もわり切れません。`}両方を余りなく分けられないので、公約数ではありません。`}`};
    case 'place-step':
    case 'place': return {formula:n>=0?`${a} × ${10**n} = ${f(a*10**n)}`:`${a} × 1/${10**(-n)} = ${f(a*10**n)}`, detail:n===0?'もとの数です。':`小数点を${n<0?'左':'右'}へ${Math.abs(n)}けた動かした表し方です。量はもとの${n<0?'1/':''}${10**Math.abs(n)}倍です。`};
    case 'multiply': {
      const p=multiplicationPlan(a,n);
      return {formula:`${p.left} × ${p.right} = ${p.product}`+(p.scale>1?`\n${p.product} × 1/${p.scale} = ${p.answer}`:'')+`\n${a} × ${f(n)} = ${p.answer}`,detail:`${a}を1個分とした${f(n)}個分は${p.answer}です。${n<1?'1個分より少ないので、もとの数より小さくなります。':n===1?'1個分なので、もとの数と同じです。':'1個分より多いので、もとの数より大きくなります。'}${p.scale>1?`${p.leftScale>1?`もとの数を${p.leftScale}倍、`:''}かける数を${p.rightScale}倍して整数として計算したので、積を1/${p.scale}倍して戻します。`:'整数の計算なので、小数点を戻す操作はありません。'}`};
    }
    case 'divide': {const exact = Math.abs(a/n-Number((a/n).toFixed(6)))<1e-10;return {formula:exact?`${a} ÷ ${f(n)} = ${f(a/n)}`:'',detail:`${a}の中に${f(n)}が${exact?'':'約'}${f(a/n)}個分あります。${exact?'商にわる数をかけると、もとの量に戻ります。':'表示は小数第六位までに丸めています。'}`};}
    case 'division-meaning': {const divisor=[0.1,1,10][n];return {formula:`10 ÷ ${divisor} = ${10/divisor}`,detail:`同じ10の中に${divisor}が${10/divisor}個入ります。一つ分が小さいほど入る個数は多くなります。`};}
    case 'division-method': {const [x,y]=divisionCases[n];return {formula:divisionPlan(x,y).map(([v,d])=>`${v} ÷ ${d}`).join(' = ')+` = ${f(x/y)}`,detail:'わる数が整数になるまで、両方を同時に10倍します。入る個数（商）は変わりません。'};}
    case 'remainder': {const q=Math.floor((n+1e-9)/a),r=Number((n-a*q).toFixed(6));return {formula:`${f(n)} ÷ ${a} = ${q} 余り ${f(r)}`,detail:`${q}本、余り${f(r)}mです。${a}×${q}＋${f(r)}＝${f(n)}。余りは${a}mより短くなっています。`};}
    case 'fraction': return {formula:`${a} ÷ ${n} = ${a}/${n}`,detail:`一つ分は${fraction(a,n)}です。小数では${Number.isInteger(a/n*1000000)?'':'約'}${f(a/n)}（小数第六位まで）。分数なら丸めずに表せます。`};
    case 'decimal-fraction': return {formula:`${f(n/10)} = ${n}/10 = ${fraction(n,10)}`,detail:`0.1が${n}個分です。表し方が変わっても量は同じです。`};
    case 'equivalent': return {formula:`${a}/${b} = ${a*n}/${b*n}`,detail:`分母も分子も${n}倍。全体の大きさを変えず、区切りだけを細かくします。`};
    case 'compare': return {formula:`${n}/3 = ${n*4}/12\n3/4 = 9/12`,detail:`同じ1/12の個数で比べると、${n*4===9?'同じ':n*4>9?`${n}/3の方が大きい`:'3/4の方が大きい'}と分かります。`};
    case 'reduction': {const d=[1,2,3,6][n];return {formula:`12/18 = ${12/d}/${18/d}`,detail:`12と18を共通の約数${d}でわります。${d===6?'最大公約数6なので、一度で2/3まで約分できます。':'さらに共通の約数でわって簡単にできるか調べましょう。'}`};}
    case 'common-denominator': return {formula:`2/3 = ${8*n}/${12*n}\n3/4 = ${9*n}/${12*n}`,detail:`分母${12*n}は3と4の公倍数です。最小公倍数は12。分子も分母も同じ倍にして、量を変えずに区切りをそろえます。`};
    case 'construction': return {formula:'',detail:['三つの辺を決め、コンパスの弧の交点を見つけます。','二つの辺とその間の角で、最後の頂点が決まります。','一つの辺とその両端の角で、二本の半直線の交点が決まります。'][n]};
    case 'fraction-add': return {formula:`${n}/3 + 1/4 = ${n*4}/12 + 3/12 = ${fraction(n*4+3,12)}`,detail:'一つ分を1/12にそろえます。12個で全体の1つ分になります。'};
    case 'fraction-subtract': return {formula:`3/4 − ${n}/6 = 9/12 − ${n*2}/12 = ${fraction(9-n*2,12)}`,detail:'分母を12にそろえて、取り去る分の個数を引きます。'};
    case 'relation': return {formula:`${a} × ${n}${b?` + ${b}`:''} = ${a*n+b}`,detail:`□に${n}を入れると△は${a*n+b}です。□が1増えると△は${a}増えます。`};
    case 'congruence': return {formula:'',detail:`右の三角形を${n}度回しています。AとD、BとE、CとFが対応し、辺3cm・4cm・5cmは変わりません。`};
    case 'triangle-angles': return {formula:`180 − ${n} − ${a} = ${180-n-a}`,detail:`角Aは${n}度、角Bは${a}度、角Cは${180-n-a}度。三つ合わせて180度です。`};
    case 'polygon-angles': return {formula:`180 × ${n-2} = ${180*(n-2)}`,detail:`${n}角形を一つの頂点から${n-2}個の三角形に分けました。角の和は${180*(n-2)}度です。`};
    case 'polygon': return {formula:Number.isInteger(360/n*1000000)?`360 ÷ ${n} = ${f(360/n)}`:'',detail:`正${n}角形。中心の角は${Number.isInteger(360/n)?'':'約'}${f(360/n)}度です。辺も角もそれぞれ等しくなります。`};
    case 'circle': return {formula:`${n} × 3.14 = ${f(n*3.14)}`,detail:`直径${n}cm、半径${f(n/2)}cm、円周は約${f(n*3.14)}cmです。円周率は3.14で計算しています。`};
    case 'circle-bounds': return {formula:`${n} × 3 = ${n*3}\n${n} × 4 = ${n*4}`,detail:`直径${n}cmなら、内側の正六角形の周り${n*3}cmより円周は長く、外側の正方形の周り${n*4}cmより短くなります。円周率は3より大きく4より小さい数です。`};
    case 'prism': return {formula:`${n} × 2 = ${n*2}\n${n} × 3 = ${n*3}`,detail:`${n}角柱：底面2枚、側面${n}枚、面の合計${n+2}枚、頂点${n*2}個、辺${n*3}本です。`};
    case 'prism-net': return {formula:'',detail:`正${n}角形の底面2枚と、長方形の側面${n}枚をつないだ展開図です。線で区切られたところを折ると角柱になります。`};
    case 'area-parallelogram': return {formula:`${a} × ${n} = ${a*n}`,detail:`底辺${a}cm、垂直な高さ${n}cm、面積${a*n}cm²です。斜めの辺の長さを高さとして使いません。`};
    case 'area-triangle': return {formula:`${a} × ${n} ÷ 2 = ${a*n/2}`,detail:`底辺${a}cm、高さ${n}cm。面積は${a*n/2}cm²。点線まで補うと同じ底辺と高さの平行四辺形です。`};
    case 'area-trapezoid': return {formula:`(${a} + ${b}) × ${n} ÷ 2 = ${(a+b)*n/2}`,detail:`上底${a}m、下底${b}m、高さ${n}m。面積は${(a+b)*n/2}m²です。`};
    case 'volume': return {formula:`${a} × ${b} × ${n} = ${a*b*n}`,detail:`${a}cm×${b}cm×${n}cmの体積は${a*b*n}cm³です。${a>=10?`1000でわると${f(a*b*n/1000)}Lです。`:`一段${a*b}個分が${n}段あります。`}`};
    case 'proportion': return {formula:`${a} × ${n} = ${a*n}`,detail:`${b}段で${a*b}cmを基準にすると、段数も高さも${f(n/b)}倍です。`};
    case 'density': return {formula:'',detail:`${a}÷${n}＝${Number.isInteger(a/n*1000000)?'':'約'}${f(a/n)}。1${lab.unit}あたり${f(a/n)}人です。${lab.unit==='km²'?'これが人口密度です。':'値が大きい方が混んでいます。'}（割り切れない場合は小数第六位まで）`};
    case 'speed': return {formula:'',detail:`${a}m÷${n}分＝分速${Number.isInteger(a/n*1000000)?'':'約'}${f(a/n)}mです。同じ道のりなら短い時間ほど速くなります。（割り切れない場合は小数第六位まで）`};
    case 'distance': return {formula:`${a} × ${n} = ${a*n}`,detail:`分速${a}mで${n}分進むと${a*n}mです。速さが一定のときの関係です。`};
    case 'percent': return {formula:`${n} ÷ ${a} = ${f(n/a)}`,detail:`${a}人をもとにすると${n}人は${f(n/a)}倍、${f(n/a*100)}％です。`};
    case 'discount': return {formula:`${a} × ${f(n/100)} = ${f(a*n/100)}\n${a} − ${f(a*n/100)} = ${f(a*(1-n/100))}`,detail:`値引き額は${f(a*n/100)}円、支払う金額は${f(a*(1-n/100))}円。支払額は定価の${100-n}％です。`};
    case 'graph': return {formula:`${n} ÷ ${a} = ${f(n/a)}`,detail:`読書好き${n}人は${f(n/a*100)}％。それ以外${a-n}人は${f((a-n)/a*100)}％。全体${a}人で100％です。`};
    case 'graph-compare': return {formula:`20 × 0.4 = 8\n30 × ${f(n/100)} = ${f(30*n/100)}`,detail:`Aは全体20人の40％で8人。Bは全体30人の${n}％で${f(30*n/100)}人。同じ長さの帯でも人数は同じとは限りません。`};
    case 'survey': return {formula:'',detail:n===0?'図書館にいる利用者だけに尋ねました。この結果だけでは、来ない人の理由や学校全体の希望は分かりません。':'利用する人も利用しない人も含めて尋ねます。回答していない人がいないか、質問が誘導的でないかも確かめます。'};
    case 'survey-chart': return {formula:'',detail:['種類ごとの人数を比べるなら棒グラフ。人数の違いを棒の長さで表します。','月ごとの変化なら折れ線グラフ。時間の順に点を結びます。','全体に占める内訳なら帯グラフや円グラフ。全体を100％にそろえます。'][n]};
    case 'mean': return {formula:Math.abs((a+b+n)/3-Number(((a+b+n)/3).toFixed(6)))<1e-10?`(${a} + ${b} + ${f(n)}) ÷ 3 = ${f((a+b+n)/3)}`:'',detail:`平均は${Number.isInteger((a+b+n)/3*1000000)?'':'約'}${f((a+b+n)/3)}${lab.unit}。元の合計を3等分した値です。割り切れない表示は小数第六位まで。飛び離れた値は測り方や記録を確かめましょう。`};
    default: throw new Error(`Unknown grade 5 lab: ${kind}`);
  }
}
