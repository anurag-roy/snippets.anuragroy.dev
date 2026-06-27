import { createFileRoute, Link } from '@tanstack/react-router';
import { XIcon } from 'lucide-react';

import { CopyCodeButtons } from '@/components/markdown/copy-code-buttons';
import { SiteHeader } from '@/components/site-header';
import { SnippetCard } from '@/components/snippet-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { getHomePageDataFn } from '@/server/queries';

type HomeSearch = {
  q?: string;
  tag?: string | string[];
};

function filterHref(filters: { q?: string; tags?: string[] }) {
  const search: HomeSearch = {};

  if (filters.q) {
    search.q = filters.q;
  }

  if (filters.tags && filters.tags.length > 0) {
    search.tag = filters.tags.length === 1 ? filters.tags[0] : filters.tags;
  }

  return { to: '/' as const, search };
}

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>): HomeSearch => {
    const q = typeof search.q === 'string' ? search.q : undefined;
    let tag: string | string[] | undefined;

    if (Array.isArray(search.tag)) {
      tag = search.tag.filter((value): value is string => typeof value === 'string');
    } else if (typeof search.tag === 'string') {
      tag = search.tag;
    }

    return { q, tag };
  },
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => getHomePageDataFn({ data: deps }),
  component: HomePage,
});

function HomePage() {
  const { renderedSnippets, activeTagDetails, query, activeTags } = Route.useLoaderData();

  return (
    <>
      <SiteHeader />
      <main className='mx-auto flex max-w-[90rem] flex-col gap-6 px-4 py-8'>
        {query || activeTagDetails.length > 0 ? (
          <section className='content-reveal flex flex-wrap items-center gap-2'>
            {query ? (
              <Badge
                variant='default'
                render={<Link aria-label={`Remove search query ${query}`} {...filterHref({ tags: activeTags })} />}
              >
                Search: {query}
                <XIcon aria-hidden='true' />
              </Badge>
            ) : null}
            {activeTagDetails.map((tag) => (
              <Badge
                key={tag.slug}
                variant='default'
                render={
                  <Link
                    aria-label={`Remove ${tag.name} filter`}
                    {...filterHref({
                      q: query,
                      tags: activeTags.filter((slug) => slug !== tag.slug),
                    })}
                  />
                }
              >
                {tag.name}
                <span className='text-primary-foreground/75'>{tag.count}</span>
                <XIcon aria-hidden='true' />
              </Badge>
            ))}
            <Button size='sm' type='button' variant='outline' render={<Link to='/' />} nativeButton={false}>
              <XIcon aria-hidden='true' data-icon='inline-start' />
              Clear
            </Button>
          </section>
        ) : null}
        {renderedSnippets.length > 0 ? (
          <section className='snippet-grid columns-1 gap-4 md:columns-2 xl:columns-3'>
            {renderedSnippets.map(({ snippet, html }) => (
              <SnippetCard html={html} key={snippet.id} snippet={snippet} />
            ))}
            <CopyCodeButtons />
          </section>
        ) : (
          <Card className='content-reveal'>
            <CardContent className='py-12 text-center text-muted-foreground'>No snippets found.</CardContent>
          </Card>
        )}
      </main>
    </>
  );
}
