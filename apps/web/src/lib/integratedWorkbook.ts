import workbook from '../../../../content/workbooks/grade6-math-science/v1/workbook.json';

export const workbookUnits = {
  ratio: {subject: 'math', title: '比'},
  proportion: {subject: 'math', title: '比例と反比例'},
  volume: {subject: 'math', title: '角柱・円柱の体積'},
  circle: {subject: 'math', title: '円の面積'},
  statistics: {subject: 'math', title: '代表値と度数分布表・ヒストグラム'},
  fractions: {subject: 'math', title: '分数のかけ算・わり算'},
  scaling: {subject: 'math', title: '拡大図と縮図'},
  plants: {subject: 'science', title: '植物のからだのはたらき'},
  lever: {subject: 'science', title: 'てこのはたらき'},
  electricity: {subject: 'science', title: '電気の利用'},
  ecosystem: {subject: 'science', title: '生物と環境'},
  nature: {subject: 'science', title: '人のくらしと自然'},
} as const;

export type WorkbookUnit = keyof typeof workbookUnits;
export type WorkbookProblem = {
  id: string; title: string; level: 1 | 2 | 3 | 4; minutes: number;
  summary: string; prerequisites: WorkbookUnit[]; reading: string[];
  questions: {prompt: string; hint: string; answer: string; units: WorkbookUnit[]}[];
};

export const difficultyLevels = [
  {level: 1, label: 'やさしい', description: '文章の条件を整理して、基本の計算と理由を考える。'},
  {level: 2, label: '標準', description: '複数の結果を比べて、計算と理科の知識を結び付ける。'},
  {level: 3, label: '応用', description: 'いくつかの条件を同時に満たす計画を立てる。'},
  {level: 4, label: '挑戦', description: '限られたデータから判断し、言えることの限界も説明する。'},
] as const;

export const workbookProblems = workbook.problems as WorkbookProblem[];
