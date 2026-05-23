import { NextResponse } from 'next/server';

import { getTagsBySlugs, listSnippets, listTags, normalizeTagFilters } from '@/server/snippets';

export const dynamic = 'force-dynamic';

function clampLimit(value: string | null) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    return 6;
  }

  return Math.max(1, Math.min(Math.trunc(parsed), 12));
}

function toExcerpt(body: string, query: string | undefined) {
  const text = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[#>*_[\]()~|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const maxLength = 140;

  if (text.length <= maxLength) {
    return text;
  }

  const firstTerm = query
    ?.toLowerCase()
    .match(/[\p{L}\p{N}_]+/u)
    ?.at(0);
  const matchIndex = firstTerm ? text.toLowerCase().indexOf(firstTerm) : -1;
  const start = matchIndex > 40 ? Math.max(matchIndex - 40, 0) : 0;
  const excerpt = text.slice(start, start + maxLength).trim();

  return `${start > 0 ? '... ' : ''}${excerpt}${start + maxLength < text.length ? ' ...' : ''}`;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = url.searchParams.get('q')?.trim() || undefined;
  const tags = normalizeTagFilters(url.searchParams.getAll('tag'));
  const limit = clampLimit(url.searchParams.get('limit'));

  const [snippets, matchingTags, selectedTags] = await Promise.all([
    listSnippets({ query, tags, limit }),
    listTags({ query, limit: 8 }),
    getTagsBySlugs(tags),
  ]);

  return NextResponse.json({
    snippets: snippets.map((snippet) => ({
      title: snippet.title,
      slug: snippet.slug,
      excerpt: toExcerpt(snippet.body, query),
      tags: snippet.tags,
    })),
    tags: matchingTags,
    selectedTags,
  });
}
