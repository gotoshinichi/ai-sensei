const groups = [
  {title: 'A 数と計算', items: [
    ['1', '整数と小数'], ['4', '小数のかけ算'], ['5', '小数のわり算'],
    ['', '小数の倍'], ['8', '偶数と奇数、倍数と約数'],
    ['9', '分数と小数、整数の関係'], ['10', '分数のたし算とひき算'],
  ]},
  {title: 'B 変化と関係', items: [
    ['3', '比例'], ['12', '単位量あたりの大きさ'], ['14', '割合'], ['16', '変わり方調べ'],
  ]},
  {title: 'C 図形', items: [
    ['2', '直方体や立方体の体積'], ['6', '合同な図形'], ['7', '図形の角'],
    ['13', '四角形と三角形の面積'], ['17', '正多角形と円周の長さ'], ['18', '角柱と円柱'],
  ]},
  {title: 'D データの活用', items: [
    ['11', '平均'], ['15', '帯グラフと円グラフ'],
  ]},
];

const supplementary = [
  '学びのとびら', 'どんな計算になるのかな？', 'おぼえているかな？',
  '考える力をのばそう（上巻）', '算数で読みとこう（上巻）',
  '考える力をのばそう（下巻）', '算数で読みとこう（下巻）', '5年のふくしゅう',
];

export default function MathCurriculum() {
  return <>
    <div className="curriculum-return">
      <a className="secondary" href="#home">← 科目を選ぶ</a>
      <span>小学5年生 ／ 算数</span>
    </div>
    <main className="curriculum-page">
      <p className="eyebrow">小学5年生 · 算数</p>
      <h1>学びたい単元を選ぼう</h1>
      <p>数、関係、図形、データ。小さな発見をつなげよう。</p>
      <p>単元のメニューをそろえました。教材はただいま準備中です。<br/>番号は教科書の単元番号です。</p>
      {groups.map(({title, items}) => <section key={title}>
        <h2>{title}</h2>
        <div className="curriculum-items">
          {items.map(([number, name]) => <button key={name} type="button" disabled>
            <strong>{number && `${number}．`}{name}</strong>
            <span>教材準備中</span>
          </button>)}
          <button className="domain-review-card" type="button" disabled>
            <strong>{title} まとめの練習問題</strong><span>教材準備中</span>
          </button>
        </div>
      </section>)}
      <section>
        <h2>学びを広げる・ふりかえる</h2>
        <div className="curriculum-items">{supplementary.map(name =>
          <button key={name} type="button" disabled><strong>{name}</strong><span>教材準備中</span></button>
        )}</div>
      </section>
    </main>
  </>;
}
