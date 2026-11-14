import Link from 'next/link';

export default function GradeNavigation({grade}: {grade: 5 | 6}) {
  return <nav className="grade-navigation" aria-label="学年ナビゲーション">
    <Link href="/">← トップページ</Link>
    <span aria-hidden="true">/</span>
    <span aria-current="page">小学{grade}年生</span>
    <Link className="grade-switch" href={grade === 5 ? '/grade6' : '/grade5'}>小学{grade === 5 ? 6 : 5}年生へ →</Link>
  </nav>;
}
