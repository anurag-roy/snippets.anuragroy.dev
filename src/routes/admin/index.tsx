import { createFileRoute, Link } from '@tanstack/react-router';
import { PlusIcon } from 'lucide-react';

import { SnippetsTable } from '@/components/admin/snippets-table';
import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { getAdminPageDataFn } from '@/server/queries';

export const Route = createFileRoute('/admin/')({
  loader: async () => getAdminPageDataFn(),
  component: AdminPage,
});

function AdminPage() {
  const { tableData, count } = Route.useLoaderData();

  return (
    <>
      <SiteHeader />
      <main className='mx-auto flex max-w-[90rem] flex-col gap-6 px-4 py-8'>
        <header className='content-reveal flex flex-col justify-between gap-4 sm:flex-row sm:items-center'>
          <h1 className='text-3xl font-semibold tracking-tight'>Saved Snippets ({count})</h1>
          <Button render={<Link to='/admin/new' />} nativeButton={false}>
            <PlusIcon aria-hidden='true' data-icon='inline-start' />
            New snippet
          </Button>
        </header>
        {tableData.length > 0 ? (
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
