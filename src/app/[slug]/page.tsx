import type { Metadata } from 'next';
import { PencilIcon } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { CopyCodeButtons } from '@/components/markdown/copy-code-buttons';
import { SiteHeader } from '@/components/site-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { getCurrentSession } from '@/server/auth';
import { renderMarkdown } from '@/server/markdown';
import { getSnippetBySlug } from '@/server/snippets';

export const dynamic = 'force-dynamic';

type SnippetPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({ params }: SnippetPageProps): Promise<Metadata> {
  const { slug } = await params;
  const snippet = await getSnippetBySlug(slug);

  if (!snippet) {
    return {
      title: 'Snippet not found',
    };
  }

  return {
    title: snippet.title,
    description: snippet.body.slice(0, 160),
  };
}

export default async function SnippetPage({ params }: SnippetPageProps) {
  const { slug } = await params;
  const [snippet, currentSession] = await Promise.all([getSnippetBySlug(slug), getCurrentSession().catch(() => null)]);

  if (!snippet) {
    notFound();
  }

  const html = await renderMarkdown(snippet.body);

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
                      render={<Link href={`/?tag=${encodeURIComponent(tag.slug)}`} />}
                    >
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              ) : null}
            </div>
            {currentSession ? (
              <Button
                size='sm'
                variant='outline'
                render={<Link href={`/admin/${snippet.slug}/edit`} />}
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
