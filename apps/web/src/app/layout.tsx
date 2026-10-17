import type { Metadata } from 'next';
import './globals.css';
import AuthGate from '@/components/AuthGate';
export const metadata: Metadata = {title:'まなびのアトリエ | データ探偵になろう',description:'小学校高学年のための、さわって学ぶ統計入門'};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="ja"><body><AuthGate>{children}</AuthGate></body></html>}
