'use client';
import ContentParagraph, {ContentLabel} from '@/components/ContentText';

import {scrollToPageTop} from '@/lib/scrollToPageTop';

import {useState} from 'react';
import {ArrowRight, FlaskConical} from 'lucide-react';
import CourseNavigation from '@/components/CourseNavigation';
import DomainReview from '@/components/DomainReview';
import {scienceReviewDomains} from '@/lib/domainReview';
import CombustionCourse from '@/components/CombustionCourse';
import ElectricityCourse from '@/components/ElectricityCourse';
import LeverCourse from '@/components/LeverCourse';
import LifeCourse,{lifeCourses,earthSpaceCourses,type InquiryTopic} from '@/components/LifeCourse';
import SolutionsCourse from '@/components/SolutionsCourse';

const source='https://ja.wikibooks.org/wiki/小学校理科/参考書6学年';
const topics=[
 {id:'combustion',group:'A 物質とエネルギー',title:'物の燃え方と空気',question:'物が燃える前と後で、空気はどう変わる？',goal:'燃えるときの空気の変化を調べ、酸素の役割を説明する。',keywords:['燃焼','酸素','二酸化炭素']},
 {id:'solutions',group:'A 物質とエネルギー',title:'水よう液の性質',question:'透明な水よう液は、どれも同じもの？',goal:'水よう液の性質や溶けているものに注目して、違いを整理する。',keywords:['酸性・中性・アルカリ性','気体が溶けた水','金属と水よう液']},
 {id:'lever',group:'A 物質とエネルギー',title:'てこのはたらき',question:'小さな力で重いものを動かすには？',goal:'支点からの距離と力の大きさを比べ、てこがつり合う条件を見つける。',keywords:['支点・力点・作用点','つり合い','身近な道具']},
 {id:'electricity',group:'A 物質とエネルギー',title:'電気の利用',question:'電気をつくって、ためて、何に変えられる？',goal:'電気を光・音・熱・運動に変える利用例を知り、むだの少ない使い方を考える。',keywords:['発電・蓄電','電気の変換','センサーとプログラム']},
 {id:'plants',group:'B 生命',title:'植物のからだのはたらき',question:'根から吸った水はどこへ行く？',goal:'水の通り道や葉のはたらきを調べ、植物が生きるしくみを説明する。',keywords:['根・茎・葉','日光とでんぷん','水の通り道']},
 {id:'body',group:'B 生命',title:'人や動物のからだ',question:'食べたものや吸った空気は、どう使われる？',goal:'呼吸・消化・吸収・血液の流れを結び付け、体を保つはたらきを考える。',keywords:['呼吸','消化と吸収','血液の循環']},
 {id:'ecosystem',group:'B 生命',title:'生物と環境',question:'生き物どうしは、どのようにつながっている？',goal:'食べる・食べられる関係や、水・空気との関わりから、生物のつながりを説明する。',keywords:['食物連鎖','水と空気','生物のつながり']},
 {id:'nature',group:'B 生命',title:'人のくらしと自然',question:'自然とともにくらすために、何ができる？',goal:'くらしを支える自然に目を向け、環境を守る工夫を根拠とともに提案する。',keywords:['自然の恵み','環境への影響','持続可能なくらし']},
 {id:'earth',group:'C 地球と宇宙',title:'大地のつくりと変化',question:'しま模様の地層は、何を教えてくれる？',goal:'地層や化石を手がかりに大地のでき方を考え、火山や地震による変化を知る。',keywords:['地層と化石','流れる水のはたらき','火山と地震']},
 {id:'moon',group:'C 地球と宇宙',title:'月と太陽',question:'月の形が日によって違って見えるのはなぜ？',goal:'太陽と月の位置関係に注目し、月の見える形が変わる理由を考える。',keywords:['太陽の光','月の形','位置関係']},
];

export default function ScienceCurriculum({onBack,initialTopic=null}:{onBack:()=>void;initialTopic?:string|null}){
 const [selected,setSelected]=useState<string|null>(initialTopic);
 const current=topics.find(t=>t.id===selected);
 const select=(id:string|null)=>{setSelected(id);scrollToPageTop()};
 if(selected&&selected in {...lifeCourses,...earthSpaceCourses})return <LifeCourse key={selected} topic={selected as InquiryTopic} onBack={()=>select(null)} onSubjects={onBack}/>;
 if(selected==='review-A'||selected==='review-B'||selected==='review-C')return <div className="science-theme"><div className="curriculum-return"><button type="button" className="secondary" onClick={onBack}>← 科目を選ぶ</button><button type="button" className="secondary" onClick={()=>select(null)}>← 理科の単元一覧</button></div><DomainReview domain={selected.slice(-1)} subject="science"/></div>;
 if(selected==='electricity')return <ElectricityCourse onBack={()=>select(null)} onSubjects={onBack}/>;
 if(selected==='lever')return <LeverCourse onBack={()=>select(null)} onSubjects={onBack}/>;
 if(selected==='solutions')return <SolutionsCourse onBack={()=>select(null)} onSubjects={onBack}/>;
 if(selected==='combustion')return <CombustionCourse onBack={()=>select(null)} onSubjects={onBack}/>;
 return <div className="science-theme">
  <div className="curriculum-return"><button className="secondary" onClick={onBack}>← 科目を選ぶ</button>{current&&<button className="secondary" onClick={()=>select(null)}>← 理科の単元一覧</button>}<span>小学6年生 ／ 理科{current&&` ／ ${current.title}`}</span></div>
  <div className={current?'course-layout':'science-overview'}>
  {current&&<CourseNavigation key={current.id} subject="理科" title={current.title} selected={0} onSelect={()=>select(current.id)} items={[{label:'Introduction',title:'この単元で学ぶこと'},...Array.from({length:8},(_,i)=>({label:`Unit ${i+1}`,title:'教材準備中',disabled:true}))]}/>}
  <main className="curriculum-page science-page">
   {current?<section className="science-detail">
    <ContentParagraph className="eyebrow">{current.group} ／ 単元の案内</ContentParagraph><h1><ContentLabel>{current.title}</ContentLabel></h1>
    <ContentParagraph className="science-question">{current.question}</ContentParagraph>
    <h2>この単元で目指すこと</h2><ContentParagraph>{current.goal}</ContentParagraph>
    <h2>学びのキーワード</h2><ul className="science-keywords">{current.keywords.map(k=><li key={k}>{k}</li>)}</ul>
    <div className="science-preparing"><strong>Unit 1〜8 の授業は準備中です</strong><p>授業・練習問題・確認問題は、これから順に追加します。</p></div>
    <button className="secondary" onClick={()=>select(null)}>ほかの単元を見てみよう</button>
   </section>:<>
    <p className="eyebrow">小学6年生 · 理科</p><h1>自然の「なぜ？」を、見つけよう。</h1>
    <p>観察して、予想して、確かめる。身近なふしぎから、世界のしくみを探ろう。</p>
    <div className="science-banner"><FlaskConical size={32} aria-hidden="true"/><div><strong>学びたい単元を選ぼう</strong><p>A「物質とエネルギー」・B「生命」・C「地球と宇宙」の10単元を、図を操作しながら学べます。</p></div><span>10の単元</span></div>
    {['A 物質とエネルギー','B 生命','C 地球と宇宙'].map(group=><section key={group}><h2>{group}</h2><div className="science-topic-grid">{topics.filter(t=>t.group===group).map(t=><button className="science-topic" key={t.id} onClick={()=>select(t.id)}><span className="science-status">{t.id==='combustion'?'授業公開中 · 5 Units':(t.id==='solutions'||t.id==='electricity')?'授業公開中 · 6 Units':t.id==='moon'?'授業公開中 · 3 Units':t.id==='lever'||t.id in {...lifeCourses,...earthSpaceCourses}?'授業公開中 · 4 Units':'単元の案内'}</span><h3><ContentLabel links={false}>{t.title}</ContentLabel></h3><ContentParagraph compact>{t.question}</ContentParagraph><strong>学ぶことを見る <ArrowRight size={15} aria-hidden="true"/></strong></button>)}{scienceReviewDomains.filter(d=>d.title===group).map(d=><button key={d.id} type="button" className="science-topic domain-review-card" onClick={()=>select(`review-${d.id}`)}><span className="science-status">全{d.questions.length}問 · {new Set(d.questions.map(q=>q.topic)).size}単元の復習</span><h3><ContentLabel links={false}>{d.title}</ContentLabel> まとめの練習問題</h3><p>10問ずつ、単元別にも。間違えた問題を解き直そう。</p><strong>練習を始める <ArrowRight size={15} aria-hidden="true"/></strong></button>)}</div></section>)}
   </>}
   <p className="science-teacher-note">公開中の理科の授業から、理科のAI先生に質問できます。</p>
   <ContentParagraph className="science-source">単元構成の参考：<a href={source} target="_blank" rel="noreferrer">Wikibooks「小学校理科／参考書6学年」</a>。掲載項目をこのサービス向けに整理し、問いと目標は独自に作成しています。</ContentParagraph>
  </main></div>
 </div>;
}
