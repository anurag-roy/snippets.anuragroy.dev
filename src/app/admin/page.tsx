import { PlusIcon } from 'lucide-react';
import Link from 'next/link';

import { SnippetsTable } from '@/components/admin/snippets-table';
import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { requireAdmin } from '@/server/auth';
import { listAdminSnippets } from '@/server/snippets';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  await requireAdmin();
  const snippets = await listAdminSnippets();
  const dateFormatter = new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const tableData = snippets.map((snippet) => ({
    title: snippet.title,
    slug: snippet.slug,
    tags: snippet.tags,
    updatedAt: snippet.updatedAt.getTime(),
    updatedAtLabel: dateFormatter.format(snippet.updatedAt),
  }));

  return (
    <>
      <SiteHeader />
      <main className='mx-auto flex max-w-[90rem] flex-col gap-6 px-4 py-8'>
        <header className='content-reveal flex flex-col justify-between gap-4 sm:flex-row sm:items-center'>
          <h1 className='text-3xl font-semibold tracking-tight'>Saved Snippets ({snippets.length})</h1>
          <Button render={<Link href='/admin/new' />} nativeButton={false}>
            <PlusIcon aria-hidden='true' data-icon='inline-start' />
            New snippet
          </Button>
        </header>
        {snippets.length > 0 ? (
          <Card className='content-reveal overflow-hidden py-0'>
            <CardContent className='p-0'>
              <SnippetsTable data={tableData} />
            </CardContent>
          </Card>
        ) : (
          <Card className='content-reveal'>
            <CardContent className='py-12 text-center text-muted-foreground'>No snippets yet.</CardContent>
          </Card>
        )}
      </main>
    </>
  );
}
