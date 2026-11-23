'use client';
import {useState} from 'react';
import {shapes,halfTurn,center,type ShapeKind} from '../lib/symmetry';

/** Rotate about the original O first; translate the finished copy for comparison. */
export default function SymmetryRotation({kind,onComplete}:{kind:ShapeKind;onComplete:()=>void}){
 const [finished,setFinished]=useState(false);
 const points=shapes[kind].points;
 return <div className="symmetry-rotation">
  <p>緑の実線がもとの図。茶色の破線の図を、中心Oのまわりに回します。</p>
  <svg viewBox="0 0 360 600" role="img" aria-label={`${shapes[kind].name}を中心Oのまわりに180度回転し、その後、比較のため下へ移動する図`}>
   <text x="20" y="30">もとの図形</text>
   <polygon points={points.map(p=>p.join(',')).join(' ')} fill="#bddacb66" stroke="#387354" strokeWidth="3"/>
   {points.map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r="4" fill="#387354"/><text x={x+(x<180?-18:8)} y={y+(y<140?-10:20)}>{'ABCDEF'[i]}</text></g>)}
   <circle cx={center[0]} cy={center[1]} r="4" fill="#235c82"/><text x="188" y="155">O</text>
   <g className="symmetry-rotating-copy" onAnimationEnd={e=>{if(e.target!==e.currentTarget)return;setFinished(true);onComplete()}}>
    <polygon points={points.map(p=>p.join(',')).join(' ')} fill="#e5ab5933" stroke="#9b5517" strokeWidth="3" strokeDasharray="8 4"/>
    {points.map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i===0?7:4} fill="#9b5517"/>)}
   </g>
   {finished&&<g transform="translate(0 300)"><text x="20" y="30">180°回した後の図形</text><circle cx="180" cy="140" r="4" fill="#235c82"/><text x="188" y="155">O</text>{points.map((p,i)=>{const [x,y]=halfTurn(p);return <text key={i} x={x+(x<180?-25:8)} y={y+(y<140?-10:20)} fill="#9b5517">{'ABCDEF'[i]}′</text>})}</g>}
  </svg>
  <p aria-live="polite">{finished?'回転が終わりました。下への移動は、比べやすくするための表示です。上下のOを同じ位置に重ねると、回転した直後の位置になります。':'180°回転 → 重なりを確かめる → 下へ移動。茶色の大きな点はAを動かした点です。'}</p>
 </div>;
}
