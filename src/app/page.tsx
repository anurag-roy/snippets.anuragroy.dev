import Link from 'next/link';
import { XIcon } from 'lucide-react';

import { CopyCodeButtons } from '@/components/markdown/copy-code-buttons';
import { SiteHeader } from '@/components/site-header';
import { SnippetCard } from '@/components/snippet-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { renderMarkdown } from '@/server/markdown';
import { getTagsBySlugs, listSnippets, normalizeTagFilters } from '@/server/snippets';

export const dynamic = 'force-dynamic';

type HomePageProps = {
  searchParams: Promise<{
    q?: string | string[];
    tag?: string | string[];
  }>;
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value.at(0) : value;
}

function filterHref(filters: { q?: string; tags?: string[] }) {
  const params = new URLSearchParams();

  if (filters.q) {
    params.set('q', filters.q);
  }

  for (const tag of filters.tags ?? []) {
    params.append('tag', tag);
  }

  const query = params.toString();
  return query ? `/?${query}` : '/';
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const query = firstParam(params.q)?.trim() || undefined;
  const activeTags = normalizeTagFilters(params.tag);
  const [snippets, activeTagDetails] = await Promise.all([
    listSnippets({ query, tags: activeTags }),
    getTagsBySlugs(activeTags),
  ]);
  const renderedSnippets = await Promise.all(
    snippets.map(async (snippet) => ({
      snippet,
      html: await renderMarkdown(snippet.body),
    }))
  );

  return (
    <>
      <SiteHeader />
      <main className='mx-auto flex max-w-[90rem] flex-col gap-6 px-4 py-8'>
        {query || activeTagDetails.length > 0 ? (
          <section className='content-reveal flex flex-wrap items-center gap-2'>
            {query ? (
              <Badge
                variant='default'
                render={<Link aria-label={`Remove search query ${query}`} href={filterHref({ tags: activeTags })} />}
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
                    href={filterHref({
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
            <Button size='sm' type='button' variant='outline' render={<Link href='/' />} nativeButton={false}>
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
