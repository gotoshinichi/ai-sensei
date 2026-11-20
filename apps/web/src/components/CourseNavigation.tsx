'use client';
import {ContentLabel} from '@/components/ContentText';

import {scrollToPageTop} from '../lib/scrollToPageTop';
import {useState} from 'react';

type Item={label:string;title:string;disabled?:boolean};
export default function CourseNavigation({title,items,selected,onSelect,subject='算数',grade=6}:{title:string;items:Item[];selected:number;onSelect:(index:number)=>void;subject?:string;grade?:number}){
 const [open,setOpen]=useState(false);
 return <aside className="course-sidebar">
   <div className="course-sidebar-brand"><span>まなびのアトリエ</span><small>小学{grade}年生 · {subject}</small></div>
   <p className="eyebrow">YOUR LEARNING PATH</p><h2>{title}</h2>
   <button className="secondary course-menu-toggle" aria-expanded={open} aria-controls="course-unit-links" onClick={()=>setOpen(!open)}>{open?'ユニット一覧を閉じる':'ユニット一覧を開く'}</button>
   <nav id="course-unit-links" className={open?'is-open':''} aria-label={`${title}のユニット`}>
    {items.map((item,i)=><button key={item.label} disabled={item.disabled} className={'course-unit-link '+(selected===i?'is-current':'')} aria-current={selected===i?'page':undefined} onClick={()=>{onSelect(i);setOpen(false);scrollToPageTop()}}>
      <span className="course-unit-number">{item.label==='Home'?'⌂':item.label==='Introduction'?'✧':item.label.replace('Unit ','').padStart(2,'0')}</span>
      <span><small><ContentLabel links={false}>{item.label}</ContentLabel></small><strong><ContentLabel links={false}>{item.title}</ContentLabel></strong></span>
    </button>)}
   </nav>
   <p className="course-sidebar-note">きみのペースで、少しずつ。</p>
 </aside>;
}
