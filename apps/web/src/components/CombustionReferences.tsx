import ContentParagraph, {ContentLabel} from '@/components/ContentText';
import course from '../../../../content/courses/science-grade6/science-grade6-combustion/v1/course.json';

function JarState({after=false}:{after?:boolean}) {
 return <svg viewBox="0 0 340 300" role="img" aria-label={after?'消火後：酸素は減って残る。二酸化炭素と水が増え、ろうは減る。ちっ素はほぼ変わらない。':'燃焼前：酸素、ちっ素、少しの二酸化炭素、水蒸気がある。'}>
 <rect x="45" y="25" width="250" height="235" rx="20" fill="#e9f4f8" stroke="#6b8e9f" strokeWidth="3"/><rect x="38" y="20" width="264" height="12" rx="5" fill="#668292"/>
 <text x="170" y="66" textAnchor="middle" fontSize="17">{after?'酸素：減ったが残る':'酸素：空気の約21％'}</text>
 <text x="170" y="103" textAnchor="middle" fontSize="17">{after?'二酸化炭素：増える':'二酸化炭素：少し'}</text><text x="170" y="140" textAnchor="middle" fontSize="17">{after?'水：新しくできる':'水蒸気：元からある'}</text><text x="170" y="177" textAnchor="middle" fontSize="17">{after?'ちっ素：ほぼ変わらない':'ちっ素：空気の大部分'}</text>
 <rect x="151" y={after?224:204} width="38" height={after?26:46} fill="#e6c68b" stroke="#927d5e"/><path d={`M170 ${after?224:204} v-8`} stroke="#455b64"/>
 {after&&[70,273].map(x=><path key={x} d={`M${x} 205 q-12 16 0 17 q12 0 0-17`} fill="#77afca"/>)}<text x="170" y="288" textAnchor="middle" fontSize="17">{after?'火が消えた後（ろうも減る）':'火をつける前'}</text></svg>;
}
export function ClosedJarReference() {
 const data=course.closedJar;
 return <details open className="combustion-reference combustion-closed-reference"><summary><ContentLabel>{data.title}</ContentLabel></summary><ContentParagraph>{data.intro}</ContentParagraph><div className="combustion-pair"><JarState/><JarState after/></div><div className="solutions-table-wrap"><table className="solutions-table"><caption>燃焼前後の変化</caption><thead><tr><th scope="col">調べるもの</th><th scope="col">燃焼前</th><th scope="col">火が消えた後</th></tr></thead><tbody>{data.rows.map(r=><tr key={r.item}><th scope="row"><ContentLabel>{r.item}</ContentLabel></th><td><ContentLabel>{r.before}</ContentLabel></td><td><ContentLabel>{r.after}</ContentLabel></td></tr>)}</tbody></table></div>{data.sections.map(s=><section key={s.title}><h3><ContentLabel>{s.title}</ContentLabel></h3><ContentParagraph>{s.text}</ContentParagraph></section>)}<figure className="combustion-visual"><figcaption>原子が結び付き直し、別の物質になる</figcaption><MoleculeReaction/><div className="reading-takeaway">{data.reactions.map(r=><ContentParagraph key={r}>{r}</ContentParagraph>)}</div><p>ろうなどに含まれる炭素と水素が、空気の酸素と反応します。</p></figure><ContentParagraph className="source-note">{data.note}</ContentParagraph></details>;
}
function MoleculeReaction({co=false}:{co?:boolean}) {
 return <svg viewBox="0 0 380 170" role="img" aria-label={co?'炭素原子1個と酸素原子1個からなる一酸化炭素':'炭素原子1個と酸素原子2個からなる二酸化炭素'}>
 <path d={co?'M160 75 H225':'M115 75 H265'} stroke="#758d9b" strokeWidth="9"/>{(co?[[150,'C'],[230,'O']]:[[110,'O'],[190,'C'],[270,'O']]).map(([x,label],i)=><g key={i}><circle cx={Number(x)} cy="75" r="29" fill={label==='C'?'#56768a':'#df9a6f'}/><text x={Number(x)} y="82" textAnchor="middle" fill="white" fontSize="23">{label}</text></g>)}<text x="190" y="139" textAnchor="middle" fontSize="20">{co?'CO：炭素1個＋酸素1個':'CO₂：炭素1個＋酸素2個'}</text></svg>;
}
function BloodTransport({co=false}:{co?:boolean}) {
 return <figure className="combustion-visual"><figcaption>{co?'COを吸い込んだ場合':'普段の酸素の運搬'}</figcaption><svg viewBox="0 0 360 390" role="img" aria-label={co?'肺から入ったCOがヘモグロビンに結び付く。運べる酸素が減り、残った酸素も細胞へ渡しにくい。':'肺で酸素がヘモグロビンに結び付き、体の細胞へ運ばれて渡される。'}>
 <path d="M180 22 V52 m0-8 l-32 28 m32-28 l32 28" stroke="#6b8796" strokeWidth="8" fill="none"/><ellipse cx="145" cy="78" rx="28" ry="38" fill="#c4e2ea"/><ellipse cx="215" cy="78" rx="28" ry="38" fill="#c4e2ea"/><text x="285" y="82" textAnchor="middle" fontSize="18">肺</text><text x="180" y="137" textAnchor="middle" fontSize="16">{co?'O₂とCOが血液へ ↓':'O₂を血液へ ↓'}</text>
 <rect x="65" y="155" width="230" height="110" rx="35" fill="#f7dce0" stroke="#bc7780" strokeWidth="3"/><text x="180" y="177" textAnchor="middle" fontSize="16">ヘモグロビン</text>{[0,1,2,3].map(i=><g key={i}><circle cx={100+i*53} cy="219" r="22" fill={co&&i<2?'#88618e':'#44869c'}/><text x={100+i*53} y="225" textAnchor="middle" fill="white" fontSize="17">{co&&i<2?'CO':'O₂'}</text></g>)}
 <text x="180" y="294" textAnchor="middle" fontSize="16">{co?'↓ 酸素を渡しにくい':'↓ 酸素を渡す'}</text><rect x="58" y="316" width="244" height="52" rx="15" fill={co?'#fff0d5':'#deeee5'} stroke="#708995"/><text x="180" y="347" textAnchor="middle" fontSize="17">{co?'脳・心臓など：酸素不足':'脳・心臓など：酸素を使える'}</text></svg><ContentParagraph>{co?'COで酸素を運ぶ場所が減り、残りのO₂も離れにくくなります。':'赤血球には、酸素を運ぶヘモグロビンがたくさんあります。'}</ContentParagraph></figure>;
}
export function CarbonMonoxideReference() {
 const data=course.carbonMonoxide;
 return <details open className="combustion-reference combustion-co-reference"><summary><ContentLabel>{data.title}</ContentLabel></summary><ContentParagraph>{data.intro}</ContentParagraph><div className="combustion-pair"><figure className="combustion-visual"><figcaption>十分に反応すると</figcaption><MoleculeReaction/><ContentParagraph>{data.complete}</ContentParagraph></figure><figure className="combustion-visual"><figcaption>不完全燃焼ではCOも生じる</figcaption><MoleculeReaction co/><ContentParagraph>{data.incomplete}</ContentParagraph></figure></div><ContentParagraph>{data.chemistry}</ContentParagraph><h3>肺で吸っても、血液が酸素を届けられなくなる</h3><div className="combustion-pair"><BloodTransport/><BloodTransport co/></div>{data.blood.map(s=><section key={s.title}><h3><ContentLabel>{s.title}</ContentLabel></h3><ContentParagraph>{s.text}</ContentParagraph></section>)}<ContentParagraph className="combustion-safety">{data.safety}</ContentParagraph><ContentParagraph className="source-note">{data.note} 色・大きさ・数の比率は実物を再現していません。</ContentParagraph><ContentParagraph className="source-note">参考：{data.sources.map((s,i)=><span key={s.url}>{i?' ／ ':''}<a href={s.url} target="_blank" rel="noreferrer"><ContentLabel links={false}>{s.title}</ContentLabel></a></span>)}</ContentParagraph></details>;
}

export function AirflowReference() {
 const data=course.airflowReference;
 return <figure className="combustion-visual airflow-reference"><figcaption><ContentLabel>{data.caption}</ContentLabel></figcaption><svg viewBox="0 0 440 390" role="img" aria-label="下の入口から新しい空気が入り、ろうそくの近くで温まって上がり、上の出口から外へ出る。青は入る空気、橙は温まった空気。">
 <path d="M105 80 V300 H335 V80" fill="#edf7fa" stroke="#759ca9" strokeWidth="6"/><path d="M105 260 v30 M335 260 v30" stroke="#edf7fa" strokeWidth="12"/>
 <rect x="203" y="225" width="34" height="73" rx="4" fill="#e7c282"/><path d="M220 225 v-12" stroke="#455965" strokeWidth="3"/><path d="M220 215 C180 204 212 174 221 158 C222 182 250 203 220 215" fill="#ec9b42"/>
 <path d="M20 277 H160 l-14-10 m14 10 l-14 10 M420 277 H280 l14-10 m-14 10 l14 10" stroke="#2889b1" strokeWidth="6" fill="none"/>
 <path d="M180 247 Q165 170 192 115 V40 l-11 14 m11-14 l11 14 M260 247 Q280 170 250 115 V40 l-11 14 m11-14 l11 14" stroke="#c77b2f" strokeWidth="6" fill="none"/>
 <text x="220" y="25" textAnchor="middle" fontSize="22">③ 上の出口</text><text x="220" y="145" textAnchor="middle" fontSize="20">② 温まって上へ</text><text x="220" y="340" textAnchor="middle" fontSize="22">① 下のすき間から入る</text><text x="220" y="375" textAnchor="middle" fontSize="18">青：新しい空気 ／ 橙：温まった空気</text>
 </svg><ol>{data.steps.map(text=><li key={text}><ContentLabel>{text}</ContentLabel></li>)}</ol><ContentParagraph className="source-note">{data.note}</ContentParagraph></figure>;
}
