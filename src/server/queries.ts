import { createServerFn } from '@tanstack/react-start';

type HomePageInput = {
  q?: string;
  tag?: string | string[];
};

export const getHomePageDataFn = createServerFn({ method: 'GET' })
  .validator((input: HomePageInput) => input)
  .handler(async ({ data }) => {
    const [{ renderMarkdown }, { getTagsBySlugs, listSnippets, normalizeTagFilters }] = await Promise.all([
      import('@/server/markdown'),
      import('@/server/snippets'),
    ]);

    const query = data.q?.trim() || undefined;
    const activeTags = normalizeTagFilters(data.tag);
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

    return {
      renderedSnippets,
      activeTagDetails,
      query,
      activeTags,
    };
  });

export const getSnippetPageDataFn = createServerFn({ method: 'GET' })
  .validator((input: { slug: string }) => input)
  .handler(async ({ data }) => {
    const [{ renderMarkdown }, { getSnippetBySlug }] = await Promise.all([
      import('@/server/markdown'),
      import('@/server/snippets'),
    ]);
    const snippet = await getSnippetBySlug(data.slug);

    if (!snippet) {
      return null;
    }

    const html = await renderMarkdown(snippet.body);

    return { snippet, html };
  });

export const getAdminPageDataFn = createServerFn({ method: 'GET' }).handler(async () => {
  const { listAdminSnippets } = await import('@/server/snippets');
  const snippets = await listAdminSnippets();
  const dateFormatter = new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return {
    tableData: snippets.map((snippet) => ({
      title: snippet.title,
      slug: snippet.slug,
      tags: snippet.tags,
      updatedAt: snippet.updatedAt.getTime(),
      updatedAtLabel: dateFormatter.format(snippet.updatedAt),
    })),
    count: snippets.length,
  };
});

export const getEditSnippetPageDataFn = createServerFn({ method: 'GET' })
  .validator((input: { slug: string }) => input)
  .handler(async ({ data }) => {
    const { getSnippetBySlug } = await import('@/server/snippets');
    return getSnippetBySlug(data.slug);
  });
