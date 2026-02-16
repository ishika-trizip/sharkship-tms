import { cn } from '@/lib/utils';
import dynamic from 'next/dynamic';
import { Poppins, Rubik } from 'next/font/google';
import type { Metadata, Viewport } from 'next';

import Provider from '@/providers/session-provider';
import { ThemeProvider } from '@/providers/theme-provider';
import QueryProvider from '../providers/query-providers';
// import { PHProvider } from '@/_analytics/posthog-provider';

import './globals.css';
import NextTopLoader from 'nextjs-toploader';
import { Toaster } from '@/components/ui/sonner';

// const PostHogPageView = dynamic(() => import('./PostHogPageView'), {
//   ssr: false
// });

export const metadata: Metadata = {
  title: 'Sharkship | Automate, Accelerate, Aggregate',
  description:
    'Sharkship is a platform that helps you automate, accelerate, and aggregate your logistics operations.',
  icons: [
    {
      rel: 'icon',
      type: 'image/x-icon',
      url: '/favicon-dark.ico',
      href: '/favicon-dark.ico',
      pathname: '/favicon-dark.ico'
    }
  ]
};

const poppins = Poppins({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-poppins',
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900']
});

const rubik = Rubik({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-rubik',
  weight: ['300', '400', '500', '600', '700', '800', '900']
});

export const viewport: Viewport = {
  initialScale: 1,
  width: 'device-width',
  maximumScale: 1,
  viewportFit: 'cover'
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scrollbar-hide" suppressHydrationWarning>
      <body className={cn(rubik.className, poppins.className, "scrollbar-hide")}>
        <ThemeProvider>
          <QueryProvider>
            <Provider>
            {/* <PHProvider> */}
              <Toaster richColors className="bg-white" duration={2000} />
              {/* <PostHogPageView /> */}
              <NextTopLoader color="#0B87C9" height={2} showSpinner={false} />
              {children}
            {/* </PHProvider> */}
          </Provider>
        </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
