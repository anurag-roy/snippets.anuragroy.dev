import { Link } from '@tanstack/react-router';
import { ArrowRightIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { SnippetSummary } from '@/server/snippets';

export function SnippetCard({ snippet, html }: { snippet: SnippetSummary; html: string }) {
  return (
    <Card className='mb-4 break-inside-avoid rounded-3xl' data-snippet-card size='sm'>
      <CardHeader>
        <CardTitle>
          <Link to='/$slug' params={{ slug: snippet.slug }} className='text-lg font-semibold' data-snippet-card-title>
            {snippet.title}
          </Link>
        </CardTitle>
        {snippet.tags.length > 0 ? (
          <div className='flex flex-wrap gap-2 pt-2'>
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
      </CardHeader>
      <CardContent>
        <div className='relative max-h-[34rem] overflow-hidden'>
          <div className='snippet-prose snippet-prose-card' dangerouslySetInnerHTML={{ __html: html }} />
          <div className='pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-b from-transparent to-card' />
          <div
            className='pointer-events-none absolute inset-x-0 bottom-3 flex translate-y-0 justify-center opacity-100 transition-[opacity,translate] duration-150 ease-[var(--ease-out)] motion-reduce:transition-none sm:translate-y-1 sm:opacity-0'
            data-snippet-card-cta
          >
            <Link
              to='/$slug'
              params={{ slug: snippet.slug }}
              className='pointer-events-auto inline-flex items-center gap-1 rounded-full border border-border bg-background/90 px-3 py-1.5 text-xs font-medium text-foreground backdrop-blur transition-[background-color,border-color,color] duration-150 ease-[var(--ease-out)] hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none motion-reduce:transition-none'
            >
              View Snippet
              <ArrowRightIcon aria-hidden='true' className='size-3.5' />
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
