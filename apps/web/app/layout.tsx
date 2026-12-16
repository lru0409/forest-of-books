import type { Metadata } from 'next';
import './globals.css';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';

import { fontVariables } from '@/lib/fonts';
import { SITE_DESCRIPTION, SITE_NAME, TITLE_TEMPLATE, buildOpenGraph } from '@/lib/metadata';
import { Toaster } from '@/components/ui/sonner';
import { DialogProvider } from '@/context/dialog';
import { AuthProvider } from '@/providers/AuthProvider';
import { AuthGuard } from '@/providers/AuthGuard';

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
    <html lang="ko" className={fontVariables}>
      <body>
        <AuthProvider>
          <AuthGuard>
            <DialogProvider>{children}</DialogProvider>
          </AuthGuard>
          <Toaster />
        </AuthProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
