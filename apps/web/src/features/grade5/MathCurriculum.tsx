const groups = [
  {title: 'A 数と計算', items: [
    '整数の性質（偶数・奇数、倍数・約数）', '整数と小数のしくみ',
    '小数のかけ算', '小数のわり算', '分数の意味と整数・小数との関係',
    '分数の大きさ（約分・通分）', '分数のたし算とひき算', '数量の関係を表す式',
  ]},
  {title: 'B 図形', items: [
    '合同な図形', '多角形の角', '正多角形と円周の長さ', '角柱と円柱',
    '三角形と四角形の面積', '立方体と直方体の体積',
  ]},
  {title: 'C 変化と関係', items: [
    '伴って変わる二つの量と比例', '単位量あたりの大きさ', '速さ', '割合と百分率',
  ]},
  {title: 'D データの活用', items: [
    '帯グラフと円グラフ', 'データを集めて問題を解決しよう', '平均と測定した値',
  ]},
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
      <p>数、図形、関係、データ。小さな発見をつなげよう。</p>
      <p>学習指導要領にそって、小学5年生の学びをそろえました。<br/>教材はただいま準備中です。</p>
      {groups.map(({title, items}) => <section key={title}>
        <h2>{title}</h2>
        <div className="curriculum-items">
          {items.map(name => <button key={name} type="button" disabled>
            <strong>{name}</strong>
            <span>教材準備中</span>
          </button>)}
          <button className="domain-review-card" type="button" disabled>
            <strong>{title} まとめの練習問題</strong><span>教材準備中</span>
          </button>
        </div>
      </section>)}
    </main>
  </>;
}
