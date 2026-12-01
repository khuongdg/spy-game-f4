import type { Metadata, Viewport } from 'next';
import { Nunito } from 'next/font/google';
import './globals.css';

const nunito = Nunito({
  subsets: ['latin', 'vietnamese'],
  weight: ['500', '600', '700', '800', '900'],
  variable: '--font-nunito',
});

export const metadata: Metadata = {
  title: 'Spyfall - Ai là gián điệp?',
  description:
    'Trò chơi suy luận tìm gián điệp phiên bản từ khóa tiếng Việt - Chơi chung 1 máy (Pass & Play)',
  icons: {
    icon: '/logo/spy-game.png',
    shortcut: '/logo/spy-game.png',
    apple: '/logo/spy-game.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${nunito.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="min-h-full font-sans bg-sky-200 text-slate-800 selection:bg-amber-200"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
