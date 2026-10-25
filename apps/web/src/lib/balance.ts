export type Rational={n:number;d:number};
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
export function rational(n:number,d=1):Rational{
 if(!Number.isSafeInteger(n)||!Number.isSafeInteger(d)||d===0)throw Error('数が大きくなりました。元に戻して試しましょう。');
 const g=gcd(Math.abs(n),Math.abs(d));return {n:n/g*(d<0?-1:1),d:Math.abs(d)/g};
}
const add=(a:Rational,b:Rational)=>rational(a.n*b.d+b.n*a.d,a.d*b.d);
const mul=(a:Rational,b:Rational)=>rational(a.n*b.n,a.d*b.d);
export type Side={a:Rational;b:Rational};
export type Balance={left:Side;right:Side};
export type Operation='+'|'−'|'×'|'÷';
export const examples=[
 {label:'x + 3 = 7',a:1,d:1,b:3,c:7},
 {label:'x − 2 = 4',a:1,d:1,b:-2,c:4},
 {label:'3 × x = 12',a:3,d:1,b:0,c:12},
 {label:'x ÷ 2 = 3',a:1,d:2,b:0,c:3},
 {label:'2 × x + 3 = 11',a:2,d:1,b:3,c:11},
 {label:'3 × x − 3 = 15',a:3,d:1,b:-3,c:15},
 {label:'x ÷ 2 + 3 = 6',a:1,d:2,b:3,c:6},
];
export function initialBalance(index:number):Balance{const e=examples[index];return {left:{a:rational(e.a,e.d),b:rational(e.b)},right:{a:rational(0),b:rational(e.c)}};}
export function operate(state:Balance,op:Operation,n:number):Balance{
 if(!Number.isInteger(n)||n<1||n>10)throw Error('1から10までの数を選んでください。');
 const change=(s:Side):Side=>op==='+'||op==='−'?{a:s.a,b:add(s.b,rational(op==='+'?n:-n))}:{a:mul(s.a,op==='×'?rational(n):rational(1,n)),b:mul(s.b,op==='×'?rational(n):rational(1,n))};
 return {left:change(state.left),right:change(state.right)};
}
export function solved(s:Balance){return s.left.a.n===s.left.a.d&&s.left.b.n===0&&s.right.a.n===0;}
