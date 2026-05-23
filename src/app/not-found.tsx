import Link from 'next/link';

import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className='mx-auto flex min-h-[calc(100vh-5rem)] max-w-2xl flex-col items-center justify-center gap-4 px-4 text-center'>
        <h1 className='text-3xl font-semibold tracking-tight'>Snippet not found</h1>
        <Button render={<Link href='/' />} nativeButton={false}>
          Back to snippets
        </Button>
      </main>
    </>
  );
}
