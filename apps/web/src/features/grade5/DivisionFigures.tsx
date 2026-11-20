'use client';
import ContentParagraph from '@/components/ContentText';

import {useEffect,useState} from 'react';
import CalculationSteps from '@/components/CalculationSteps';
import {divisionCases,divisionPlan,formatNumber as f} from './mathContent';

export function DivisionMeaning({index}:{index:number}) {
 const divisor=[0.1,1,10][index],count=Math.round(10/divisor);
 return <figure className="g5-diagram" data-division-count={count}><svg viewBox="0 0 480 280" role="img" aria-label={`同じ10に${divisor}が${count}個入る`}>
  <text x="25" y="30" fontSize="20">全体は同じ10</text>
  {Array.from({length:count},(_,i)=><rect data-division-piece key={i} x={30+(i%10)*42} y={55+Math.floor(i/10)*15} width={count===1?420:42} height={count===100?15:150} fill={i%2?'#c4dfd0':'#82b29a'} stroke="#315743" strokeWidth=".7"/>)}
  <text x="25" y="238" fontSize="20">一つ分：{divisor}　入る個数：{count}</text>
  <text x="25" y="267">細かく区切るほど、個数は増えます。</text>
 </svg><figcaption>10 ÷ {divisor} ＝ {count}。全体の面積は同じで、各区画が一つ分です。{divisor===0.1?'1が10個、その一つ一つをさらに10等分すると、0.1が100個になります。':divisor===1?'1のまとまりが10個あります。':'全体10が、そのまま1個分です。'}</figcaption></figure>;
}

export function DivisionMethod({index,interactive=false}:{index:number;interactive?:boolean}) {
 const [shown,setShown]=useState(0),[a,b]=divisionCases[index],plan=divisionPlan(a,b);
 useEffect(()=>setShown(0),[index]);
 const limit=interactive?shown:plan.length;
 return <section className="g5-division-method">
  <figure className="g5-diagram"><svg viewBox="0 0 480 170" role="img" aria-label={`${a}と${b}を同じ倍率で大きくしても、何個分かは変わらない`}><text x="25" y="35" fontSize="22">{a} ÷ {b}</text><text x="25" y="78">わられる数とわる数を、両方とも10倍</text><text x="25" y="122" fontSize="22">{plan.length>1?`${plan[1][0]} ÷ ${plan[1][1]}`:'わる数はすでに整数 → そのままわる'}</text><text x="25" y="157">「何個入るか」は変わりません。</text></svg></figure>
  <ol>{plan.slice(0,limit+1).map(([x,y],i)=><li key={i}><strong>{i===0?'もとの式':'両方をさらに10倍'}：</strong>{x} ÷ {y} — {Number.isInteger(y)?'わる数が整数になりました。':'わる数に小数部分があるので、まだ続けます。'}</li>)}</ol>
  {limit>=plan.length-1?<><CalculationSteps text={`${plan.at(-1)![0]} ÷ ${plan.at(-1)![1]} = ${f(a/b)}`}/><ContentParagraph>わる数が整数になったところで止めて計算します。商は{f(a/b)}です。{b===2?'5.4は0.1が54個分。54÷2=27なので、0.1が27個分の2.7です。':''}</ContentParagraph></>:<p>両方の数を同じ倍率で動かしましょう。</p>}
  {interactive&&<div className="button-row"><button type="button" className="secondary" disabled={shown>=plan.length-1} onClick={()=>setShown(v=>v+1)}>両方を10倍する</button><button type="button" className="secondary" onClick={()=>setShown(0)}>計算手順を最初に戻す</button></div>}
 </section>;
}

export function RemainderFigure({length,interactive=false}:{length:number;interactive?:boolean}) {
 const tenths=Math.round(length*10),count=Math.floor(tenths/4),left=(tenths%4)/10;
 const [shown,setShown]=useState(count);
 useEffect(()=>setShown(count),[count,length]);
 const used=Math.min(shown,count),x=(v:number)=>30+v/6*420;
 return <figure className="g5-diagram" data-cut-count={count} data-cut-remainder={left}>
  <svg viewBox="0 0 480 245" role="img" aria-label={`${length}mから0.4mを${used}本分区切りました。全部では${count}本で余り${left}m`}>
   <text x="25" y="30" fontSize="20">全部：{length}m ／ 1本：0.4m</text>
   <rect x="30" y="65" width={length/6*420} height="65" fill="#fff6d9" stroke="#315743"/>
   {Array.from({length:used},(_,i)=><g key={i}><rect data-cut-piece x={x(i*.4)} y="65" width={.4/6*420} height="65" fill={i%2?'#c4dfd0':'#82b29a'} stroke="#315743"/><text x={x(i*.4+.2)} y="105" textAnchor="middle" fontSize="12">{i+1}</text></g>)}
   <text x="25" y="163">数えた本数：{used}本　使った長さ：{f(used*.4)}m</text>
   <text x="25" y="195">{used===count?`残り${left}mには、0.4mはもう入りません。`:'0.4mずつ、もう1本取れるか確かめよう。'}</text>
   <text x="25" y="226">{count+1}本なら{f((count+1)*.4)}mになり、全体をこえます。</text>
  </svg>
  {interactive&&<div className="button-row"><button type="button" className="secondary" onClick={()=>setShown(0)}>1本ずつ数える</button><button type="button" className="secondary" disabled={used>=count} onClick={()=>setShown(v=>v+1)}>もう1本区切る</button><button type="button" className="secondary" onClick={()=>setShown(count)}>全部の区切りを見る</button></div>}
  <figcaption>{tenths} ÷ 4 ＝ {count} 余り {tenths%4}で、先に整数の本数を求めます。10倍して数えた余りを1/10倍すると{left}mです。</figcaption>
 </figure>;
}
