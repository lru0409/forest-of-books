import { Noto_Sans_KR, Noto_Serif_KR } from 'next/font/google';

const notoSansKR = Noto_Sans_KR({ subsets: ['latin'], variable: '--font-sans' });
const notoSerifKR = Noto_Serif_KR({ subsets: ['latin'], variable: '--font-serif' });

export const fontVariables = `${notoSansKR.variable} ${notoSerifKR.variable}`;
