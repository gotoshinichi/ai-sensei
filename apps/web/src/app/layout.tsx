import type { Metadata } from 'next';
import './globals.css';
import AuthGate from '@/components/AuthGate';
export const metadata: Metadata = {title:'まなびのアトリエ | 小学5・6年生の算数・理科',description:'小学5・6年生の算数と理科。問いと発見から学ぶ学習プラットフォーム。'};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="ja"><body><AuthGate>{children}</AuthGate></body></html>}
