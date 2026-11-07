import type {ReactNode} from 'react';

type Reading={title:string;sections:{title:string;text:string}[];flow:string[];reflection:string};
export default function ScienceFurtherReading({reading,children,opening}:{reading:Reading;children?:ReactNode;opening?:ReactNode}) {
 return <div className="science-reference-page"><h2>より深く学ぼう</h2>{opening}<p>しくみや実験の考え方を、もう一歩詳しく読んでみましょう。</p><h3>{reading.title}</h3>
 {reading.sections.map(section=><section key={section.title}><h4>{section.title}</h4><p>{section.text}</p></section>)}
 <figure className="combustion-visual"><figcaption>つながりを整理しよう</figcaption><ol className="combustion-process">{reading.flow.map((text,i)=><li key={text}><span>{i+1}</span><p>{text}</p>{i<reading.flow.length-1&&<b aria-hidden="true">↓</b>}</li>)}</ol></figure>
 {children}<p className="reading-takeaway">{reading.reflection}</p></div>;
}
