import type {ReactNode} from 'react';
import MathText,{mathChildren} from './MathText';

/** A stacked fraction, with the Japanese reading available to screen readers. */
export default function MathFraction({n,d}:{n:number|string;d:number|string}){
 return <span className="math-fraction" role="img" aria-label={`${d}分の${n}`}>
  <span aria-hidden="true"><MathText text={String(n)}/></span><span aria-hidden="true"><MathText text={String(d)}/></span>
 </span>;
}

export function Equation({children}:{children:ReactNode}){
 return <div className="fraction-equation">{mathChildren(children)}</div>;
}

export function reduced(n:number,d:number):[number,number]{
 let a=n,b=d;
 while(b){const r=a%b;a=b;b=r;}
 return [n/a,d/a];
}

export function FractionResult({n,d}:{n:number;d:number}){
 const [top,bottom]=reduced(n,d);
 return bottom===1?<span>{top}</span>:<MathFraction n={top} d={bottom}/>;
}
