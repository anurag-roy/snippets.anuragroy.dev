import { createServerFn } from '@tanstack/react-start';

import { getCurrentSessionFn } from '@/server/auth';
import type { SnippetActionState } from '@/server/snippet-mutations';

function clampLimit(value: number | undefined) {
  if (value === undefined || !Number.isFinite(value)) {
    return 6;
  }

  return Math.max(1, Math.min(Math.trunc(value), 12));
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

async function requireSession() {
  const session = await getCurrentSessionFn();

  if (!session) {
    throw new Error('Unauthorized');
  }

  return session;
}

export const searchSnippetsFn = createServerFn({ method: 'GET' })
  .validator((input: { q?: string; tags?: string[]; limit?: number }) => input)
  .handler(async ({ data }) => {
    const { getTagsBySlugs, listSnippets, listTags, normalizeTagFilters } = await import('@/server/snippets');
    const query = data.q?.trim() || undefined;
    const tags = normalizeTagFilters(data.tags ?? []);
    const limit = clampLimit(data.limit);

    const [snippets, matchingTags, selectedTags] = await Promise.all([
      // Search only needs a short body window for excerpts — avoid shipping full Markdown bodies.
      listSnippets({ query, tags, limit, includeBody: false }),
      listTags({ query, limit: 8 }),
      getTagsBySlugs(tags),
    ]);

    return {
      snippets: snippets.map((snippet) => ({
        title: snippet.title,
        slug: snippet.slug,
        excerpt: toExcerpt(snippet.body, query),
        tags: snippet.tags,
      })),
      tags: matchingTags,
      selectedTags,
    };
  });

export type CreateSnippetInput = {
  title: string;
  slug?: string;
  tags?: string;
  body: string;
};

export type UpdateSnippetInput = CreateSnippetInput & {
  currentSlug: string;
};

function toFormData(input: CreateSnippetInput) {
  const formData = new FormData();
  formData.set('title', input.title);
  formData.set('body', input.body);

  if (input.slug) {
    formData.set('slug', input.slug);
  }

  if (input.tags) {
    formData.set('tags', input.tags);
  }

  return formData;
}

export const createSnippetFn = createServerFn({ method: 'POST' })
  .validator((input: CreateSnippetInput) => input)
  .handler(async ({ data }) => {
    await requireSession();
    const { createSnippetFromForm } = await import('@/server/snippet-mutations');
    const result = await createSnippetFromForm(toFormData(data));

    if (!result.ok) {
      return {
        ok: false as const,
        state: result.state,
      };
    }

    return {
      ok: true as const,
      redirectTo: '/admin',
    };
  });

export const updateSnippetFn = createServerFn({ method: 'POST' })
  .validator((input: UpdateSnippetInput) => input)
  .handler(async ({ data }) => {
    await requireSession();
    const { updateSnippetFromForm } = await import('@/server/snippet-mutations');
    const result = await updateSnippetFromForm(data.currentSlug, toFormData(data));

    if (!result.ok) {
      return {
        ok: false as const,
        state: result.state,
      };
    }

    return {
      ok: true as const,
      redirectTo: `/admin/${result.slug}/edit`,
      slug: result.slug,
    };
  });

export const deleteSnippetFn = createServerFn({ method: 'POST' })
  .validator((input: { slug: string }) => input)
  .handler(async ({ data }) => {
    await requireSession();
    const { deleteSnippet } = await import('@/server/snippets');
    await deleteSnippet(data.slug);

    return {
      redirectTo: '/admin',
    };
  });

export type SnippetMutationResponse =
  | {
      ok: true;
      redirectTo: string;
      slug?: string;
    }
  | {
      ok: false;
      state: SnippetActionState;
    };
