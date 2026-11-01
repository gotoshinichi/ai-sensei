import bank from '../../../../content/reviews/math-grade6.json';
import scienceBank from '../../../../content/reviews/science-grade6.json';
export type ReviewQuestion=typeof bank.domains[number]['questions'][number];
export const reviewDomains=bank.domains;
export const scienceReviewDomains=scienceBank.domains;
/** Round-robin topics so a mixed set does not consist of one consecutive topic. */
export function reviewSets(questions:ReviewQuestion[],category='all'){
 const buckets=new Map<string,ReviewQuestion[]>();
 for(const q of questions){if(category!=='all'&&q.category!==category)continue;const bucket=buckets.get(q.category)||[];bucket.push(q);buckets.set(q.category,bucket);}
 const ordered:ReviewQuestion[]=[];
 const lists=Array.from(buckets.values());
 for(let i=0;lists.some(b=>i<b.length);i++)for(const bucket of lists)if(bucket[i])ordered.push(bucket[i]);
 return Array.from({length:Math.ceil(ordered.length/10)},(_,i)=>ordered.slice(i*10,i*10+10));
}
export function reviewResult(questions:ReviewQuestion[],answers:Record<string,string>){
 return {correct:questions.filter(q=>answers[q.id]===q.answer).length,unanswered:questions.filter(q=>!answers[q.id]).length,retry:questions.filter(q=>answers[q.id]!==q.answer)};
}
