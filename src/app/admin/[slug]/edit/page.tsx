import Link from 'next/link';
import { notFound } from 'next/navigation';

import { updateSnippetAction } from '@/app/admin/actions';
import { DeleteSnippetButton } from '@/components/forms/delete-snippet-button';
import { SnippetForm } from '@/components/forms/snippet-form';
import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { requireAdmin } from '@/server/auth';
import { getSnippetBySlug } from '@/server/snippets';

export const dynamic = 'force-dynamic';

type EditSnippetPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function EditSnippetPage({ params }: EditSnippetPageProps) {
  const { slug } = await params;
  await requireAdmin(`/admin/${slug}/edit`);
  const snippet = await getSnippetBySlug(slug);

  if (!snippet) {
    notFound();
  }

  const action = updateSnippetAction.bind(null, snippet.slug);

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
            <Button variant='outline' render={<Link href='/admin' />} nativeButton={false}>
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
              action={action}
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
