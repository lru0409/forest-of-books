import type { Metadata } from 'next';
import './globals.css';
import { Gowun_Batang, Noto_Sans_KR } from 'next/font/google';

import { cn } from '@/lib';
import { SITE_DESCRIPTION, SITE_NAME, TITLE_TEMPLATE, buildOpenGraph } from '@/lib/metadata';
import { Toaster } from '@/components/ui/sonner';
import { DialogProvider } from '@/context/dialog';
import { AuthProvider } from '@/providers/AuthProvider';
import { AuthGuard } from '@/providers/AuthGuard';

const notoSansKR = Noto_Sans_KR({ subsets: ['latin'], variable: '--font-sans' });
const gowunBatang = Gowun_Batang({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-serif',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'),
  title: {
    default: SITE_NAME,
    template: TITLE_TEMPLATE,
  },
  description: SITE_DESCRIPTION,
  openGraph: buildOpenGraph(),
  twitter: { card: 'summary' },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={cn('font-sans', notoSansKR.variable, gowunBatang.variable)}>
      <body>
        <AuthProvider>
          <AuthGuard>
            <DialogProvider>{children}</DialogProvider>
          </AuthGuard>
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
