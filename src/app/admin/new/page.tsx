import Link from 'next/link';

import { createSnippetAction } from '@/app/admin/actions';
import { SnippetForm } from '@/components/forms/snippet-form';
import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { requireAdmin } from '@/server/auth';

export const dynamic = 'force-dynamic';

export default async function NewSnippetPage() {
  await requireAdmin();

  return (
    <>
      <SiteHeader />
      <main className='mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8'>
        <header className='content-reveal flex items-center justify-between gap-4'>
          <h1 className='text-3xl font-semibold tracking-tight'>New snippet</h1>
          <Button variant='outline' render={<Link href='/admin' />} nativeButton={false}>
            Back
          </Button>
        </header>
        <Card className='content-reveal rounded-3xl'>
          <CardHeader>
            <CardTitle>Snippet details</CardTitle>
          </CardHeader>
          <CardContent>
            <SnippetForm action={createSnippetAction} submitLabel='Create' />
          </CardContent>
        </Card>
      </main>
    </>
  );
}
