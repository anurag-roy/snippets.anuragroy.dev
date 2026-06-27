import { createFileRoute, Link } from '@tanstack/react-router';

import { SnippetForm } from '@/components/forms/snippet-form';
import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const Route = createFileRoute('/admin/new')({
  component: NewSnippetPage,
});

function NewSnippetPage() {
  return (
    <>
      <SiteHeader />
      <main className='mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8'>
        <header className='content-reveal flex items-center justify-between gap-4'>
          <h1 className='text-3xl font-semibold tracking-tight'>New snippet</h1>
          <Button variant='outline' render={<Link to='/admin' />} nativeButton={false}>
            Back
          </Button>
        </header>
        <Card className='content-reveal rounded-3xl'>
          <CardHeader>
            <CardTitle>Snippet details</CardTitle>
          </CardHeader>
          <CardContent>
            <SnippetForm mode='create' submitLabel='Create' />
          </CardContent>
        </Card>
      </main>
    </>
  );
}
