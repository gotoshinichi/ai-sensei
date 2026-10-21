'use client';
import {useState} from 'react';
import course from '../../../../content/courses/math-grade6-fractions/v2/course.json';
import MathFraction,{Equation,FractionResult} from './MathFraction';
import {AreaModel,ChallengePicture,DivisionModel,FractionText,PizzaModel,SharingModel,VisualBox} from './FractionVisuals';
import FractionDrill from './FractionDrill';
import FractionWordPractice from './FractionWordPractice';
import {courseDrills,meaningChecks} from '@/lib/fractionsV2';

function ReadingFigures({index}:{index:number}){
 if(index===0)return <>
  <VisualBox title="3分の1枚が、3つ分"><div className="pizza-equations"><div><PizzaModel parts={3} taken={1}/><p>1切れは <MathFraction n={1} d={3}/> 枚</p></div><div><PizzaModel parts={3} taken={3}/><p>3切れで1枚</p></div></div><Equation><MathFraction n={1} d={3}/><span>× 3 ＝ 1</span></Equation></VisualBox>
  <h2>「半分」は、何の半分？</h2><AreaModel a={3} b={4} c={1} d={2}/><p><FractionText text="青と緑を合わせた3/4枚がもとの量。その半分は緑の3マスです。1枚全体の8マスと比べて3/8枚になります。"/></p>
  <div className="reading-takeaway"><strong>かけ算でも小さくなる</strong><p>半分だけ取れば、もとの量より小さくなります。1倍は全部、2倍は同じ量を2つ分です。</p></div>
 </>;
 if(index===1)return <>
  <AreaModel a={2} b={3} c={3} d={5}/><div className="formula-panel"><span>全体の分け方と、選んだ部分を数える</span><Equation><MathFraction n={2} d={3}/><span>×</span><MathFraction n={3} d={5}/><span>＝</span><MathFraction n="2 × 3" d="3 × 5"/><span>＝</span><MathFraction n={6} d={15}/></Equation></div>
  <h2>1枚をこえる量にも使える</h2><div className="pizza-equations"><PizzaModel parts={3} taken={3}/><PizzaModel parts={3} taken={2}/></div><p><FractionText text="1枚と2/3枚を合わせると5/3枚。その半分は、1/3枚の半分である1/6枚が5つ分なので5/6枚です。"/></p><Equation><MathFraction n={5} d={3}/><span>×</span><MathFraction n={1} d={2}/><span>＝</span><MathFraction n={5} d={6}/></Equation>
  <p>計算前に、1より小さい数をかけるので答えはもとの量より小さいと予想できます。</p>
 </>;
 if(index===2)return <>
  <div className="method-comparison"><VisualBox title="先にかけて、あとで約分"><Equation><MathFraction n={4} d={9}/><span>×</span><MathFraction n={3} d={8}/><span>＝</span><MathFraction n={12} d={72}/><span>＝</span><MathFraction n={1} d={6}/></Equation><p>12と72をどちらも12でわります。</p></VisualBox><VisualBox title="先に約分して、あとでかける"><div className="cancel-pairs"><span>分子4・分母8<br/>両方 ÷4 → 1・2</span><span>分子3・分母9<br/>両方 ÷3 → 1・3</span></div><Equation><MathFraction n={1} d={3}/><span>×</span><MathFraction n={1} d={2}/><span>＝</span><MathFraction n={1} d={6}/></Equation></VisualBox></div>
  <h2>帯分数は、同じ大きさの分数に直す</h2><div className="pizza-equations"><PizzaModel parts={2} taken={2}/><PizzaModel parts={2} taken={1}/></div><p><FractionText text="1と1/2は、1/2枚が3つ分だから3/2。3/2×4/5=12/10=6/5と計算できます。"/></p><div className="reading-takeaway">約分は分子側と分母側の組を選びます。分子どうしだけを消すと、値が変わってしまいます。</div>
 </>;
 if(index===3)return <>
  <SharingModel n={3} d={4} people={2}/><div className="formula-panel"><Equation><MathFraction n={3} d={4}/><span>÷ 2 ＝</span><MathFraction n={3} d={4}/><span>×</span><MathFraction n={1} d={2}/><span>＝</span><MathFraction n={3} d={8}/></Equation></div>
  <VisualBox title="かけると1になる、逆数のペア"><div className="inverse-pairs"><div><Equation><span>2 ×</span><MathFraction n={1} d={2}/><span>＝ 1</span></Equation></div><div><Equation><MathFraction n={2} d={3}/><span>×</span><MathFraction n={3} d={2}/><span>＝ 1</span></Equation></div></div><p>0に何をかけても0なので、0の逆数はありません。0ではわれません。</p></VisualBox>
 </>;
 if(index===4)return <>
  <VisualBox title="1枚の中に、3分の1枚が何切れ？"><PizzaModel parts={3} taken={3}/><Equation><span>1 ÷</span><MathFraction n={1} d={3}/><span>＝ 3</span></Equation><p><FractionText text="答えは3切れ分。1÷3＝1/3は「3人で分けた1人分」で、別の問いです。"/></p></VisualBox>
  <DivisionModel a={3} b={4} c={2} d={3}/>
  <div className="formula-panel"><span>わる数を1にそろえる</span><Equation><span>（</span><MathFraction n={3} d={4}/><span>×</span><MathFraction n={3} d={2}/><span>）÷（</span><MathFraction n={2} d={3}/><span>×</span><MathFraction n={3} d={2}/><span>）</span></Equation><Equation><span>＝</span><MathFraction n={9} d={8}/><span>÷ 1 ＝</span><MathFraction n={9} d={8}/></Equation><p>両方に同じ数をかけても商は変わりません。わる数を1にするため、その逆数を使います。</p></div>
  <p><FractionText text="答え9/8杯分は、1杯と1/8杯分。満杯が2杯作れるという意味ではありません。9/8×2/3=3/4 Lで検算できます。"/></p>
 </>;
 return <><ChallengePicture/><div className="solution-path"><span>① 何を求める？</span><span>② 量の関係を式に</span><span>③ 計算と単位</span><span>④ もとに戻して確かめる</span></div><p>「〜の何分のいくつ」はかけ算、「その量が何個分」はわり算。同じ言葉だけに頼らず、図にして量の関係を考えましょう。</p><p>重さから長さを求めるときも、「1 mの重さ × 長さ ＝ 全体の重さ」という関係が使えます。</p></>;
}

const fractionOptions=[[3,4],[2,3],[4,5],[1,2]];
function Practice({index}:{index:number}){
 const [values,setValues]=useState([2,3,3,5]);
 const [pieces,setPieces]=useState(1),[portion,setPortion]=useState(0);
 const [people,setPeople]=useState(2),[amount,setAmount]=useState(0);
 const [division,setDivision]=useState(0),[cancel,setCancel]=useState(false),[worked,setWorked]=useState(0);
 const [a,b,c,d]=values;
 if(index===0)return <>
  <h2>集める・一部分を取る</h2><VisualBox title="3分の1枚を、何切れ集める？"><PizzaModel parts={3} taken={pieces}/><div className="fraction-presets">{[1,2,3].map(n=><button className="secondary" key={n} aria-pressed={pieces===n} onClick={()=>setPieces(n)}>{n}切れ</button>)}</div><Equation><MathFraction n={1} d={3}/><span>× {pieces} ＝</span><FractionResult n={pieces} d={3}/><span>枚</span></Equation></VisualBox>
  <p><FractionText text="次は、もとの3/4枚から取る量を変えよう。"/></p><div className="fraction-presets">{['半分を取る','3分の2を取る','全部を取る'].map((label,i)=><button key={label} className="secondary" aria-pressed={portion===i} onClick={()=>setPortion(i)}>{label}</button>)}</div>
  <AreaModel a={3} b={4} c={portion===1?2:1} d={portion===0?2:portion===1?3:1}/><p>一部分を取るなら、もとの量より小さくなります。全部を取ると同じです。</p>
 </>;
 if(index===1)return <>
  <h2>図のマスと式を、一緒に変えよう</h2><p>左辺の4つの数字を選べます。ここでは図を1枚以内に収めるため、分子は分母以下です。</p>
  <div className="fraction-editor"><div className="editable-equation">{[0,2].map(offset=><div className="area-factor" key={offset}>{offset===2&&<span>×</span>}<div className="editable-fraction">{[offset,offset+1].map(i=><select key={i} aria-label={['もとの量の分子','もとの量の分母','かける数の分子','かける数の分母'][i]} value={values[i]} onChange={e=>setValues(old=>{const next=[...old];next[i]=Number(e.target.value);if(i%2===1)next[i-1]=Math.min(next[i-1],next[i]);return next;})}>{Array.from({length:i%2===1?6:values[i+1]},(_,j)=><option key={j+1}>{j+1}</option>)}</select>)}</div></div>)}<span>＝</span><output aria-live="polite" aria-label="計算結果"><FractionResult n={a*c} d={b*d}/></output></div><p>分母は1〜6。分母を下げて分子を超えた場合、分子も同じ値に調整します。</p></div>
  <AreaModel a={a} b={b} c={c} d={d}/><Equation><MathFraction n={`${a} × ${c}`} d={`${b} × ${d}`}/><span>＝</span><MathFraction n={a*c} d={b*d}/><span>＝</span><FractionResult n={a*c} d={b*d}/></Equation>
 </>;
 if(index===2)return <>
  <h2>途中で約分すると、数字はどう変わる？</h2><p>左右の式の値は変えずに、かける数を小さくします。</p><div className="fraction-editor"><Equation><MathFraction n={cancel?1:4} d={cancel?3:9}/><span>×</span><MathFraction n={cancel?1:3} d={cancel?2:8}/><span>＝</span><MathFraction n={1} d={6}/></Equation><button className="primary" onClick={()=>setCancel(!cancel)}>{cancel?'約分前に戻す':'分子・分母の組を約分する'}</button></div><div aria-live="polite">{cancel?<div className="cancel-pairs"><span>4と8を ÷4 → 1と2</span><span>3と9を ÷3 → 1と3</span></div>:<p>分子4と分母8、分子3と分母9を同じ数でわれそうです。</p>}</div>
  <VisualBox title="同じ量でも、分け方が違う"><div className="equivalent-strips"><div className="equal-bar"><span style={{width:'50%'}}/></div><p><MathFraction n={1} d={2}/> ＝ <MathFraction n={2} d={4}/> ＝ <MathFraction n={3} d={6}/></p></div><p>約分は量を減らす操作ではありません。同じ量を、より小さな整数の組で表します。</p></VisualBox>
 </>;
 if(index===3){const [n,den]=fractionOptions[amount];return <>
  <h2>量と人数を変えて、等しく分けよう</h2><div className="fraction-controls"><label>全体の量<select value={amount} onChange={e=>setAmount(Number(e.target.value))}>{fractionOptions.map(([x,y],i)=><option value={i} key={i}>{y}分の{x} L</option>)}</select></label><label>分ける人数<select value={people} onChange={e=>setPeople(Number(e.target.value))}>{[2,3,4,5].map(n=><option key={n} value={n}>{n}人</option>)}</select></label></div><SharingModel n={n} d={den} people={people}/><Equation><MathFraction n={n} d={den}/><span>÷ {people} ＝</span><MathFraction n={n} d={den}/><span>×</span><MathFraction n={1} d={people}/><span>＝</span><FractionResult n={n} d={den*people}/></Equation><p>人数を増やすと、1人分はどう変わるかな？</p>
 </>;}
 if(index===4){const examples=[[1,1,1,3],[3,4,1,4],[2,3,1,2],[3,4,2,3],[3,4,3,2]];const [n,den,r,s]=examples[division];return <>
  <h2>コップの量を基準に、何杯分か考えよう</h2><div className="fraction-presets">{examples.map((v,i)=><button key={i} className="secondary" aria-pressed={division===i} onClick={()=>setDivision(i)}><FractionResult n={v[0]} d={v[1]}/> ÷ <FractionResult n={v[2]} d={v[3]}/></button>)}</div><DivisionModel a={n} b={den} c={r} d={s}/><Equation><FractionResult n={n} d={den}/><span>÷</span><FractionResult n={r} d={s}/><span>＝</span><MathFraction n={n} d={den}/><span>×</span><MathFraction n={s} d={r}/><span>＝</span><FractionResult n={n*s} d={den*r}/></Equation><p>{r<s?'1より小さい数でわったので、答えの数値は大きくなりました。':r>s?'1より大きい数でわったので、答えの数値は小さくなりました。':'1でわると、答えの数値は変わりません。'}量が増減したのではなく、何杯分かを数えています。</p>
 </>;}
 return <>
  <h2>例題を、順番にほどこう</h2><p><FractionText text="3/5 Lのジュースの2/3を配ります。1杯に1/10 Lずつ入れると、何杯分になるでしょう？"/></p>
  <div className="solution-path"><span><FractionText text="もとの量：3/5 L"/></span><span><FractionText text="配る割合：2/3"/></span><span><FractionText text="1杯：1/10 L"/></span></div><button className="primary" disabled={worked===3} onClick={()=>setWorked(n=>Math.min(3,n+1))}>{worked===3?'3つの手順を確認できたね':'次の手順を開く'}</button><button className="secondary" onClick={()=>setWorked(0)}>手順を閉じる</button>
  <div aria-live="polite">{worked>=1&&<div className="formula-panel"><span>① 配る量</span><Equation><MathFraction n={3} d={5}/><span>×</span><MathFraction n={2} d={3}/><span>＝</span><MathFraction n={2} d={5}/><span>L</span></Equation></div>}{worked>=2&&<><DivisionModel a={2} b={5} c={1} d={10}/><p><FractionText text="② 2/5 ÷ 1/10 = 4杯分"/></p></>}{worked>=3&&<div className="reading-takeaway"><strong>③ もとに戻して確認</strong><p><FractionText text="1/10 Lを4杯集めると2/5 L。配る量と一致しました。"/></p></div>}</div>
 </>;
}

export default function FractionCourseLesson({index,onStage}:{index:number;onStage:(stage:number)=>void}){
 const u=course.units[index];const [step,setStep]=useState(0),[choice,setChoice]=useState<number|null>(null),[checked,setChecked]=useState(false),[memo,setMemo]=useState('');
 const go=(s:number)=>{setStep(s);onStage(s);window.scrollTo(0,0)};
 const check=meaningChecks[index];
 return <section className="fraction-lesson fraction-unit-one">
  <p className="eyebrow">UNIT {index+1} ／ {course.units.length}</p><h1>{u.title}</h1><div className="goal-box">目標：{u.goal}</div>
  <div className="steps">{['読んでみよう','さわってみよう','たしかめよう',index===5?'文章題に挑戦':'計算練習10問'].map((label,i)=><button key={label} className={step===i?'current':''} aria-current={step===i?'step':undefined} onClick={()=>go(i)}>{i+1} {label}</button>)}</div>
  {step===0?<><p><FractionText text={u.text}/></p><ReadingFigures index={index}/><div className="formula-panel"><span>このUnitのまとめ</span><p><FractionText text={u.formula}/></p><p><FractionText text={u.example}/></p></div><div className="reading-takeaway"><FractionText text={u.note}/></div><button className="primary" onClick={()=>go(1)}>図を動かしてみよう →</button></>:null}
  <div hidden={step!==1}><Practice index={index}/><button className="primary" onClick={()=>go(2)}>意味をたしかめよう →</button></div>
  {step===2?<>{index<5?<><fieldset className="fraction-quiz"><legend><FractionText text={check.prompt}/></legend>{check.options.map((option,i)=><label key={option}><input type="radio" name={`check-${u.id}`} checked={choice===i} onChange={()=>{setChoice(i);setChecked(false)}}/><FractionText text={option}/></label>)}</fieldset><button className="primary" onClick={()=>setChecked(true)}>答え合わせ</button><div aria-live="polite">{checked&&<div className="reading-takeaway"><strong>{choice===null?'答えを選んでね。':choice===check.answer?'正解！':'もう一度、図と式を比べてみよう。'}</strong>{choice!==null&&<p><FractionText text={check.explanation}/></p>}</div>}</div></>:<><h2>文章題を解く準備はできたかな？</h2><ul><li>もとの量と、求めたい量を分けよう。</li><li>一部分を求める？ 等しく分ける？ 何個分かを求める？</li><li>答えの単位と、もとに戻るかを確かめよう。</li></ul></>}
   <label htmlFor={`memo-${u.id}`}>{index===5?'式を選ぶときに気をつけたいことを書こう。':'このUnitで分かったことを、自分の言葉で説明しよう。'}</label><textarea id={`memo-${u.id}`} value={memo} onChange={e=>setMemo(e.target.value)}/><p className="source-note">記述は自分の振り返り用で、自動採点しません。</p><button className="primary" onClick={()=>go(3)}>{index===5?'最後のチャレンジ・文章題6問へ':'計算練習10問へ'} →</button></>:null}
  <div hidden={step!==3}>{index===5?<FractionWordPractice active={step===3}/>:<FractionDrill active={step===3} questions={courseDrills[index]} reductionHint={index===2} hint={index===0?'ピザやマスの図を思い浮かべて計算しよう。':index===3?'整数でわるときは、その人数に等しく分けた1人分を考えよう。':'計算前に大きさを予想し、最後に答えを確かめよう。'}/>}</div>
 </section>;
}
