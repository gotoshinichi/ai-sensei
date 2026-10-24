import {FractionText} from './FractionVisuals';
export function answerOptions(answer:string,seed:number){
 const [a,b=1]=answer.split('/').map(Number);const v=a/b;
 const candidates=[answer];const seen=new Set([v.toFixed(10)]);
 const possible=answer.includes('/')?[`${b}/${a}`,`${a+1}/${b}`,`${a}/${b+1}`]:[String(v*10),String(v/10),String(v-1)];
 for(const option of [...possible,String(v+1),String(v+2),String(v+3),String(v+4)]){const [n,d=1]=option.split('/').map(Number);const value=n/d;if(value>=0&&Number.isFinite(value)&&!seen.has(value.toFixed(10))){candidates.push(option);seen.add(value.toFixed(10));}if(candidates.length===4)break;}
 const shift=seed%4;return [...candidates.slice(shift),...candidates.slice(0,shift)];
}
export default function AnswerChoices({answer,value,onChange,name,seed=0,options}:{answer:string;value:string;onChange:(v:string)=>void;name:string;seed?:number;options?:string[]}){
 return <div className="answer-choices">{(options??answerOptions(answer,seed)).map((option,i)=><label key={option}><input type="radio" name={name} checked={value===option} onChange={()=>onChange(option)}/><span>{['ア','イ','ウ','エ'][i]}　<FractionText text={option}/></span></label>)}</div>;
}
