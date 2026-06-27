import { createRootRoute, HeadContent, Link, Outlet, Scripts } from '@tanstack/react-router';

import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { ThemeProvider } from '@/components/theme-provider';
import { getCurrentSessionFn } from '@/server/auth';
import appCss from '@/styles/globals.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      { title: 'Snippets' },
      {
        name: 'description',
        content: 'Reusable code snippets for day-to-day development.',
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
      {
        rel: 'icon',
        href: '/favicon.svg',
        type: 'image/svg+xml',
      },
      {
        rel: 'preconnect',
        href: 'https://rsms.me/',
      },
      {
        rel: 'preconnect',
        href: 'https://fonts.googleapis.com',
      },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'stylesheet',
        href: 'https://rsms.me/inter/inter.css',
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@100..800&display=swap',
      },
    ],
  }),
  beforeLoad: async () => {
    const session = await getCurrentSessionFn();
    return { session };
  },
  notFoundComponent: NotFoundPage,
  component: RootComponent,
});

function RootComponent() {
  return (
    <html lang='en' suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className='min-h-screen bg-background text-foreground'>
        <ThemeProvider attribute='class' defaultTheme='system' disableTransitionOnChange enableSystem>
          <Outlet />
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  );
}

function NotFoundPage() {
  return (
    <>
      <SiteHeader />
      <main className='mx-auto flex min-h-[calc(100vh-5rem)] max-w-2xl flex-col items-center justify-center gap-4 px-4 text-center'>
        <h1 className='text-3xl font-semibold tracking-tight'>Snippet not found</h1>
        <Button render={<Link to='/' />} nativeButton={false}>
          Back to snippets
        </Button>
      </main>
    </>
  );
}
