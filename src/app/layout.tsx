import type { Metadata, Viewport } from 'next';
import { Inter, Manrope } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { LanguageProvider } from '@/components/language-provider';
import { StoreProvider } from '@/components/store-provider';
import { ToastProvider } from '@/components/ui/toast';
import { PwaRegister } from '@/components/pwa-register';

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'DISHA — Your Hospital, Simplified',
    template: '%s · DISHA',
  },
  description:
    'Navigate your hospital, track your turn and complete your visit in a language you understand. Less confusion. Less waiting. Better access.',
  manifest: '/manifest.webmanifest',
  applicationName: 'DISHA',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'DISHA',
  },
  icons: {
    icon: '/icons/icon.svg',
    apple: '/icons/apple-touch-icon.svg',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F7F8F5' },
    { media: '(prefers-color-scheme: dark)', color: '#111815' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

const themeInitScript = `(function(){try{var t=localStorage.getItem('disha-theme');var d=t==='light'?'light':t==='dark'?'dark':(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');var r=document.documentElement;r.classList.toggle('dark',d==='dark');r.style.colorScheme=d;}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${manrope.variable} ${inter.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="bg-bg text-text antialiased">
        <ThemeProvider>
          <LanguageProvider>
            <StoreProvider>
              <ToastProvider>
                {children}
                <PwaRegister />
              </ToastProvider>
            </StoreProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
