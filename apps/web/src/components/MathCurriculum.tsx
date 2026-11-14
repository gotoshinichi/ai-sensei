'use client';
import {scrollToPageTop} from '../lib/scrollToPageTop';
import {useState, type ReactNode} from 'react';
import Fractions from './Fractions';
import NumberCourses from './NumberCourses';
import DomainReview from './DomainReview';
import TeacherChat from './TeacherChat';
import fractionsCourse from '../../../../content/courses/math-grade6-fractions/v2/course.json';
import equationsCourse from '../../../../content/courses/math-grade6-equations/v1/course.json';
import scalingCourse from '../../../../content/courses/math-grade6-scaling/v1/course.json';
import symmetryCourse from '../../../../content/courses/math-grade6-symmetry/v1/course.json';
import circleCourse from '../../../../content/courses/math-grade6-circle/v1/course.json';
import volumeCourse from '../../../../content/courses/math-grade6-volume/v1/course.json';
import estimationCourse from '../../../../content/courses/math-grade6-estimation/v1/course.json';
import inquiryCourse from '../../../../content/courses/math-grade6-inquiry/v1/course.json';
import probabilityCourse from '../../../../content/courses/math-grade6-probability/v1/course.json';
import wordproblemsCourse from '../../../../content/courses/math-grade6-wordproblems/v1/course.json';
const groups=[['A 数と計算','分数のかけ算・わり算','分数・小数・整数の混じった計算','文字を使った式','等式の性質：天秤で考えよう','文章をそのまま式であらわそう'],['B 変化と関係','比','比例と反比例'],['C 図形','拡大図と縮図','線対称・点対称（対称な図形）','円の面積','角柱・円柱の体積','概数とおよその面積'],['D データの活用','代表値と度数分布表・ヒストグラム','統計的な問題解決','起こり得る場合（確率の基礎）']];
export default function MathCurriculum({statistics,onBack,initialTopic=''}:{statistics:ReactNode;onBack:()=>void;initialTopic?:string}){
 const [selected,setSelected]=useState(initialTopic);const [chat,setChat]=useState(false);
 if(selected.startsWith('review-'))return <><div className="curriculum-return"><button className="secondary" onClick={onBack}>← 科目を選ぶ</button><button className="secondary" onClick={()=>{setSelected('');scrollToPageTop()}}>← 小学6年生の算数メニュー</button></div><DomainReview key={selected} domain={selected.slice(7)}/></>;
 if(selected)return <><div className="curriculum-return"><button className="secondary" onClick={onBack}>← 科目を選ぶ</button><button className="secondary" onClick={()=>{setSelected('');scrollToPageTop()}}>← 小学6年生の算数メニュー</button><span>{selected==='probability'?'D データの活用 ／ 起こり得る場合（確率の基礎）':selected==='inquiry'?'D データの活用 ／ 統計的な問題解決':selected==='estimation'?'C 図形 ／ 概数とおよその面積':selected==='volume'?'C 図形 ／ 角柱・円柱の体積':selected==='circle'?'C 図形 ／ 円の面積':selected==='symmetry'?'C 図形 ／ 線対称・点対称':selected==='scaling'?'C 図形 ／ 拡大図と縮図':selected==='ratio'?'B 変化と関係 ／ 比':selected==='proportion'?'B 変化と関係 ／ 比例と反比例':selected==='statistics'?'D データの活用 ／ 代表値と度数分布表・ヒストグラム':`A 数と計算 ／ ${groups[0][selected==='mixed'?2:selected==='expressions'?3:selected==='wordproblems'?5:selected==='equations'?4:1]}`}</span></div>{selected==='statistics'?statistics:selected==='probability'||selected==='inquiry'||selected==='estimation'||selected==='volume'||selected==='circle'||selected==='symmetry'||selected==='scaling'||selected==='wordproblems'||selected==='equations'||selected==='mixed'||selected==='expressions'||selected==='proportion'||selected==='ratio'?<NumberCourses key={selected} topic={selected}/>:<Fractions/>}</>;
 return <><div className="curriculum-return"><button className="secondary" onClick={onBack}>← 科目を選ぶ</button><span>小学6年生 ／ 算数</span></div><main className="curriculum-page"><p className="eyebrow">小学6年生 · 算数</p><h1>学びたい単元を選ぼう</h1><p>数、関係、図形、データ。小さな発見をつなげよう。</p>{groups.map(([title,...items],g)=><section key={title}><h2>{title}</h2><div className="curriculum-items">{items.map((name,i)=>{const ready=g===0||g===1||(g===2&&i<=4)||(g===3&&i<=2);return <button key={name} disabled={!ready} onClick={()=>{setSelected(g===0?['fractions','mixed','expressions','equations','wordproblems'][i]:g===1?(i===0?'ratio':'proportion'):g===2?['scaling','symmetry','circle','volume','estimation'][i]:['statistics','inquiry','probability'][i]);scrollToPageTop()}}><strong>{name}</strong><span>{ready?`Introduction ＋ ${g===0?(i===0?fractionsCourse.units.length:i===3?equationsCourse.units.length:i===4?wordproblemsCourse.units.length:4):g===1?(i===0?7:5):g===2?[scalingCourse,symmetryCourse,circleCourse,volumeCourse,estimationCourse][i].units.length:(i===0?8:i===1?inquiryCourse.units.length:probabilityCourse.units.length)}ユニット →`:'教材準備中'}</span></button>})}<button className="domain-review-card" onClick={()=>{setSelected(`review-${['A','B','C','D'][g]}`);scrollToPageTop()}}><strong>{title} まとめの練習問題</strong><span>40問 ／ 10問ずつ・単元別・解き直し →</span></button></div></section>)}</main><TeacherChat topic="curriculum" open={chat} onOpen={()=>setChat(true)} onClose={()=>setChat(false)} unit={0} title="小学6年生の算数" stage="overview" values={[]} leveled={false}/></>;
}
