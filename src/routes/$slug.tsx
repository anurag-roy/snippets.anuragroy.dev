import { createFileRoute, getRouteApi, Link, notFound } from '@tanstack/react-router';
import { PencilIcon } from 'lucide-react';

import { CopyCodeButtons } from '@/components/markdown/copy-code-buttons';
import { SiteHeader } from '@/components/site-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { getSnippetPageDataFn } from '@/server/queries';

export const Route = createFileRoute('/$slug')({
  loader: async ({ params }) => {
    const data = await getSnippetPageDataFn({ data: { slug: params.slug } });

    if (!data) {
      throw notFound();
    }

    return data;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: 'Snippet not found' }],
      };
    }

    return {
      meta: [
        { title: `${loaderData.snippet.title} - snippets.anuragroy.dev` },
        {
          name: 'description',
          content: loaderData.snippet.body.slice(0, 160),
        },
      ],
    };
  },
  component: SnippetPage,
});

function SnippetPage() {
  const { snippet, html } = Route.useLoaderData();
  const { session } = getRouteApi('__root__').useRouteContext();

  return (
    <>
      <SiteHeader />
      <main className='bg-background'>
        <article className='content-reveal mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10'>
          <header className='flex flex-col justify-between gap-4 sm:flex-row sm:items-start'>
            <div className='flex flex-col gap-4'>
              <h1 className='text-3xl font-semibold tracking-tight'>{snippet.title}</h1>
              {snippet.tags.length > 0 ? (
                <div className='flex flex-wrap gap-2'>
                  {snippet.tags.map((tag) => (
                    <Badge
                      key={tag.slug}
                      variant='secondary'
                      render={
                        <Link
                          to='/'
                          search={{
                            tag: tag.slug,
                          }}
                        />
                      }
                    >
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              ) : null}
            </div>
            {session ? (
              <Button
                size='sm'
                variant='outline'
                render={<Link params={{ slug: snippet.slug }} to='/admin/$slug/edit' />}
                nativeButton={false}
              >
                <PencilIcon aria-hidden='true' data-icon='inline-start' />
                Edit
              </Button>
            ) : null}
          </header>
          <Separator />
          <div className='snippet-prose' dangerouslySetInnerHTML={{ __html: html }} />
          <CopyCodeButtons />
        </article>
      </main>
    </>
  );
}
