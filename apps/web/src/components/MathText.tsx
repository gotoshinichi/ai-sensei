import {Children,cloneElement,isValidElement,type ReactNode} from 'react';

/** Style variables without changing stored formulas, answer values or English words. */
export default function MathText({text}:{text:string}){
 return <>{text.split(/(?<![A-Za-z])([xyXY])(?![A-Za-z])/g).map((part,i)=>i%2?<var className="math-variable" key={i}>{part}</var>:part)}</>;
}

export function mathChildren(children:ReactNode):ReactNode{
 return Children.map(children,child=>{
  if(typeof child==='string')return <MathText text={child}/>;
  if(isValidElement<{children?:ReactNode}>(child)&&typeof child.type==='string'&&child.type!=='var'){
   return cloneElement(child,{},mathChildren(child.props.children));
  }
  return child;
 });
}
