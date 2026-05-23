import type { Metadata } from 'next';

import { ThemeProvider } from '@/components/theme-provider';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Snippets',
    template: '%s - snippets.anuragroy.dev',
  },
  description: 'Reusable code snippets for day-to-day development.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en' suppressHydrationWarning>
      <head>
        <link rel='preconnect' href='https://fonts.googleapis.com' />
        <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- Use hosted Google Fonts to keep font files out of the Worker assets. */}
        <link
          rel='stylesheet'
          href='https://fonts.googleapis.com/css2?family=Inter:wght@100..900&family=JetBrains+Mono:wght@100..800&display=swap'
        />
      </head>
      <body className='min-h-screen bg-background text-foreground'>
        <ThemeProvider attribute='class' defaultTheme='system' disableTransitionOnChange enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
