import type {Metadata} from 'next';
import Grade5App from '@/features/grade5/Grade5App';

export const metadata: Metadata = {title: '小学5年生の算数・理科 | まなびのアトリエ'};

export default function Page() {return <Grade5App/>;}
