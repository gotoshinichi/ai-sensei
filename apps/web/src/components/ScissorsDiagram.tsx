'use client';
import ContentParagraph from '@/components/ContentText';

import {useState} from 'react';

export default function ScissorsDiagram({interactive=false}:{interactive?:boolean}) {
 const [near,setNear]=useState(true);
 const x=near?165:90;
 return <figure className="combustion-visual lever-scissors">
  <figcaption>はさみは、ねじを支点にした二つのてこ</figcaption>
  <svg viewBox="0 0 460 330" role="img" aria-label={`はさみの左側が刃、中央のねじが支点、右側の持ち手が力点。紙を切る作用点は${near?'ねじに近い所':'刃先の方'}。持ち手を閉じると刃も閉じる。`}>
   <rect x={x-20} y="108" width="40" height="84" rx="3" fill="#fff0bf" stroke="#b69441" strokeWidth="2"/>
   <path d="M40 105 Q100 108 220 145 L303 190 L296 204 L213 163 Z" fill="#d1e0e7" stroke="#527080" strokeWidth="3"/>
   <path d="M40 205 Q100 202 220 165 L303 120 L296 106 L213 147 Z" fill="#aec5d1" stroke="#527080" strokeWidth="3"/>
   <ellipse cx="330" cy="111" rx="43" ry="26" transform="rotate(-22 330 111)" fill="none" stroke="#287a94" strokeWidth="12"/>
   <ellipse cx="330" cy="199" rx="43" ry="26" transform="rotate(22 330 199)" fill="none" stroke="#287a94" strokeWidth="12"/>
   <circle cx="220" cy="155" r="12" fill="#eabe54" stroke="#795f29" strokeWidth="2"/>
   <path d="M214 155 h12" stroke="#795f29" strokeWidth="2"/>
   <path d="M395 95 v45 l-7-10 m7 10 l7-10 M395 215 v-45 l-7 10 m7-10 l7 10" stroke="#287a94" strokeWidth="4" fill="none"/>
   <circle cx={x} cy="155" r="7" fill="#b56b22"/>
   <path d={`M${x} 148 V65 H90`} fill="none" stroke="#b56b22" strokeWidth="2"/>
   <text x="90" y="30" textAnchor="middle" fontSize="20">作用点</text><text x="90" y="54" textAnchor="middle" fontSize="16">紙を切る場所</text>
   <path d="M220 169 V265" stroke="#795f29" strokeWidth="2"/>
   <text x="220" y="289" textAnchor="middle" fontSize="20">支点：ねじ</text>
   <path d="M330 80 V60" stroke="#287a94" strokeWidth="2"/>
   <text x="335" y="30" textAnchor="middle" fontSize="20">力点：持ち手</text><text x="335" y="54" textAnchor="middle" fontSize="16">指で閉じる力を加える</text>
   <text x="75" y="240" textAnchor="middle" fontSize="17">刃</text>
  </svg>
  {interactive&&<div className="button-row">{[true,false].map(v=><button type="button" key={String(v)} className={near===v?'primary':'secondary'} aria-pressed={near===v} onClick={()=>setNear(v)}>{v?'ねじに近い所で切る':'刃先の方で切る'}</button>)}</div>}
  <ContentParagraph role={interactive?'status':undefined}>{near?'ねじに近い所では、支点から作用点までの距離が短くなり、同じ手の力でも大きな力を紙に伝えられます。':'刃先の方では、支点から作用点までの距離が長くなり、同じ手の力で紙に伝わる力は小さくなります。'}</ContentParagraph>
  <p className="source-note">紙と刃の位置関係を示す模式図です。二つの持ち手を近づけると、二枚の刃が閉じて紙を切ります。</p>
 </figure>;
}
