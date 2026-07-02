'use client';

import { getRouteApi, Link } from '@tanstack/react-router';
import { PlusIcon } from 'lucide-react';

import { Commandbar } from '@/components/commandbar';
import { Button } from '@/components/ui/button';
import { UserMenu } from '@/components/user-menu';

const rootRouteApi = getRouteApi('__root__');

export function SiteHeader() {
  const { session } = rootRouteApi.useRouteContext();

  return (
    <header className='sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-xl supports-backdrop-filter:bg-background/75'>
      <div className='mx-auto flex max-w-360 items-center justify-between gap-3 px-4 py-4'>
        <Link
          to='/'
          aria-label='Snippets home'
          className='flex shrink-0 items-center gap-2.5 transition-transform duration-150 ease-out active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:transform-none'
        >
          <img src='/logo.svg' alt='Snippets' width={27} height={32} className='h-8 w-auto' />
          <span className='font-sans text-xl font-bold tracking-tight text-foreground'>Snippets</span>
        </Link>
        <nav className='flex items-center gap-2'>
          {session ? (
            <Button size='sm' render={<Link to='/admin/new' />} nativeButton={false}>
              <PlusIcon aria-hidden='true' data-icon='inline-start' />
              <span className='hidden sm:inline'>New Snippet</span>
            </Button>
          ) : null}
          <Commandbar isAuthenticated={Boolean(session)} />
          {session ? (
            <UserMenu user={session.user} />
          ) : (
            <Button size='sm' variant='ghost' render={<Link to='/login' />} nativeButton={false}>
              Login
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
