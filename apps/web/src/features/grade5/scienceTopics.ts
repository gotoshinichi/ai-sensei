// 単元メニュー専用。教材本文・Unit・AI用の公開教材レジストリではない。
export const scienceDomains = ['A 物質とエネルギー', 'B 生命', 'C 地球と宇宙'] as const;

export const scienceTopics = [
  {id: 'dissolving', group: scienceDomains[0], title: '物のとけ方', question: '水にとけた物は、どこへ行ったのだろう？', goal: '水の量や温度などの条件をそろえて調べ、とける量のきまりや重さの変化を説明する。', keywords: ['全体の重さ', 'とける量の限度', '水の量と温度', 'とけた物の取り出し'], source: 'A(1)'},
  {id: 'pendulum', group: scienceDomains[0], title: 'ふりこの運動', question: 'ふりこが１往復する時間は、何で変わるのだろう？', goal: '重さ・長さ・ふれはばのうち変える条件を決め、１往復する時間に関係する条件を調べる。', keywords: ['１往復する時間', 'ふりこの長さ', '条件をそろえる'], source: 'A(2)'},
  {id: 'electromagnet', group: scienceDomains[0], title: '電流がつくる磁力', question: '電磁石を強くするには、何を変えればよいのだろう？', goal: '電流の向きや大きさ、コイルの巻数を調べ、電磁石の極や強さとの関係を説明する。', keywords: ['電磁石', '電流の向きと大きさ', 'コイルの巻数'], source: 'A(3)'},
  {id: 'germination', group: scienceDomains[1], title: '植物の発芽と成長', question: '種子が芽を出すときと、植物が育つときに必要なものは同じ？', goal: '発芽と成長を分けて調べ、水・空気・温度、種子の養分、日光や肥料との関係を説明する。', keywords: ['発芽の条件', '種子のでんぷん', '成長と日光・肥料'], source: 'B(1)ア(ア)〜(ウ)'},
  {id: 'flowers', group: scienceDomains[1], title: '花から実へ', question: '花がさいた後、どのように実や種子ができるのだろう？', goal: '花のつくりと受粉の有無を調べ、受粉と実・種子のでき方を関係付けて説明する。', keywords: ['おしべ・めしべ・がく・花びら', '花粉と受粉', '風や昆虫の役割'], source: 'B(1)ア(エ)'},
  {id: 'fish', group: scienceDomains[1], title: '魚のたんじょう', question: '魚の卵の中は、日がたつとどう変わるのだろう？', goal: '魚の雌雄や卵の中の変化を継続して観察し、ふ化までの成長を時間と関係付けて説明する。', keywords: ['雌と雄', '卵の中の変化と養分', 'ふ化'], source: 'B(2)ア(ア)'},
  {id: 'human-birth', group: scienceDomains[1], title: '人のたんじょう', question: '赤ちゃんは、生まれるまでどのように育つのだろう？', goal: '資料を調べる計画を立て、母体内での成長や養分の受け取り方を時間と関係付けて説明する。', keywords: ['母体内の成長', 'へその緒', '生命のつながり'], source: 'B(2)ア(イ)'},
  {id: 'running-water', group: scienceDomains[2], title: '流れる水のはたらきと土地の変化', question: '川を流れる水は、土地の様子をどう変えるのだろう？', goal: '流れる水の速さや量に着目し、土地を変えるはたらきや上流・下流の石の違いを調べる。', keywords: ['しん食・運ぱん・たい積', '上流と下流', '増水と自然災害'], source: 'B(3)'},
  {id: 'weather', group: scienceDomains[2], title: '天気の変化', question: '雲の様子から、これからの天気を予想できるだろうか？', goal: '雲の量や動きを観察し、気象情報と結び付けて天気の変化を予想する。', keywords: ['雲の量と動き', '気象情報', '天気の変化のきまり'], source: 'B(4)'},
  {id: 'typhoon', group: scienceDomains[2], title: '台風と天気の変化', question: '台風が近づくと、天気や雨の降り方はどう変わるのだろう？', goal: '台風の進路と降雨の資料を比べ、天気の変化や自然災害との関係を考える。', keywords: ['台風の進路', '降雨', '自然災害'], source: 'B(4)・内容の取扱い(6)'},
];
