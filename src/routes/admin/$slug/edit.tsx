import { createFileRoute, Link, notFound } from '@tanstack/react-router';

import { DeleteSnippetButton } from '@/components/forms/delete-snippet-button';
import { SnippetForm } from '@/components/forms/snippet-form';
import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getEditSnippetPageDataFn } from '@/server/queries';

export const Route = createFileRoute('/admin/$slug/edit')({
  loader: async ({ params }) => {
    const snippet = await getEditSnippetPageDataFn({ data: { slug: params.slug } });

    if (!snippet) {
      throw notFound();
    }

    return { snippet };
  },
  component: EditSnippetPage,
});

function EditSnippetPage() {
  const { snippet } = Route.useLoaderData();

  return (
    <>
      <SiteHeader />
      <main className='mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8'>
        <header className='content-reveal flex flex-col justify-between gap-4 sm:flex-row sm:items-center'>
          <div>
            <h1 className='text-3xl font-semibold tracking-tight'>Edit snippet</h1>
            <p className='text-muted-foreground'>/{snippet.slug}</p>
          </div>
          <div className='flex gap-2'>
            <Button variant='outline' render={<Link to='/admin' />} nativeButton={false}>
              Back
            </Button>
            <DeleteSnippetButton slug={snippet.slug} />
          </div>
        </header>
        <Card className='content-reveal rounded-3xl'>
          <CardHeader>
            <CardTitle>Snippet details</CardTitle>
          </CardHeader>
          <CardContent>
            <SnippetForm
              mode='edit'
              submitLabel='Save changes'
              value={{
                title: snippet.title,
                slug: snippet.slug,
                body: snippet.body,
                tags: snippet.tags.map((tag) => tag.name),
              }}
            />
          </CardContent>
        </Card>
      </main>
    </>
  );
}
