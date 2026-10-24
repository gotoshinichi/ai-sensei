import {BookOpen, Truck, Receipt} from 'lucide-react';

export default function NotebookChallenge(){
 return <figure className="fraction-area notebook-challenge">
  <figcaption>ノートの代金と送料を合わせると、いくら？</figcaption>
  <div className="challenge-flow">
   <div><BookOpen aria-hidden="true"/><strong>1冊120円のノート</strong><p>買う冊数：x冊</p></div>
   <span aria-hidden="true">＋</span>
   <div><Truck aria-hidden="true"/><strong>送料80円</strong><p>1回の注文につき</p></div>
   <span aria-hidden="true">＝</span>
   <div><Receipt aria-hidden="true"/><strong>合計の代金：y円</strong><p>5冊買うと、いくら？</p></div>
  </div>
  <p>ノートの冊数が変わると、合計の代金はどう変わるかな？ 送料は何冊買っても80円です。</p>
 </figure>;
}
