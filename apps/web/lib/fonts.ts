import { Gowun_Batang, Noto_Sans_KR } from 'next/font/google';

const notoSansKR = Noto_Sans_KR({ subsets: ['latin'], variable: '--font-sans' });
const gowunBatang = Gowun_Batang({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-serif',
});

export const fontVariables = `${notoSansKR.variable} ${gowunBatang.variable}`;
