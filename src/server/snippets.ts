import { and, desc, eq, isNull, ne } from 'drizzle-orm';

import { getD1, getDb } from '@/server/db';
import type { NormalizedTag } from '@/lib/snippet-normalize';
import { snippet, snippetTag, tag } from '@/server/schema';

export type SnippetSummary = {
  id: string;
  title: string;
  slug: string;
  body: string;
  bodyHtml: string | null;
  createdAt: Date;
  updatedAt: Date;
  tags: NormalizedTag[];
};

export type SnippetCardData = {
  id: string;
  title: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
  tags: NormalizedTag[];
};

export type TagWithCount = NormalizedTag & {
  count: number;
};

type SnippetRow = {
  id: string;
  title: string;
  slug: string;
  body: string;
  bodyHtml: string | null;
  createdAt: number;
  updatedAt: number;
};

type TagRow = {
  snippetId?: string;
  name: string;
  slug: string;
  count?: number;
};

type QueryParam = string | number;

export class SlugTakenError extends Error {
  constructor(slug: string) {
    super(`The slug "${slug}" is already in use.`);
  }
}

export function toFtsQuery(value: string | undefined) {
  const terms =
    value
      ?.toLowerCase()
      .match(/[\p{L}\p{N}_]+/gu)
      ?.slice(0, 8) ?? [];

  if (terms.length === 0) {
    return null;
  }

  return terms.map((term) => `${term}*`).join(' ');
}

export function normalizeTagFilters(input: string | string[] | undefined) {
  const rawTags = Array.isArray(input) ? input : input ? [input] : [];
  const seen = new Set<string>();
  const tags: string[] = [];

  for (const rawTag of rawTags) {
    const slug = rawTag.trim().toLowerCase();

    if (!slug || seen.has(slug)) {
      continue;
    }

    seen.add(slug);
    tags.push(slug);
  }

  return tags;
}

function fromRow(row: SnippetRow, tags: NormalizedTag[]): SnippetSummary {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    body: row.body,
    bodyHtml: row.bodyHtml,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
    tags,
  };
}

async function getTagsForSnippetIds(ids: string[]) {
  if (ids.length === 0) {
    return new Map<string, NormalizedTag[]>();
  }

  const d1 = getD1();
  const placeholders = ids.map(() => '?').join(', ');
  const result = await d1
    .prepare(
      `SELECT st.snippetId, t.name, t.slug
       FROM snippet_tag st
       INNER JOIN tag t ON t.id = st.tagId
       LEFT JOIN (
         SELECT tagId, COUNT(*) AS count
         FROM snippet_tag
         GROUP BY tagId
       ) tag_counts ON tag_counts.tagId = t.id
       WHERE st.snippetId IN (${placeholders})
       ORDER BY tag_counts.count DESC, t.name ASC`
    )
    .bind(...ids)
    .all<TagRow>();

  const tagsBySnippet = new Map<string, NormalizedTag[]>();

  for (const id of ids) {
    tagsBySnippet.set(id, []);
  }

  for (const row of result.results ?? []) {
    if (!row.snippetId) {
      continue;
    }

    tagsBySnippet.get(row.snippetId)?.push({
      name: row.name,
      slug: row.slug,
    });
  }

  return tagsBySnippet;
}

export async function listSnippets(
  filters: {
    query?: string;
    tag?: string;
    tags?: string[];
    limit?: number;
    includeBody?: boolean;
  } = {}
) {
  const d1 = getD1();
  const match = toFtsQuery(filters.query);
  const tagFilters = normalizeTagFilters(filters.tags ?? filters.tag);
  const joinParams: QueryParam[] = [];
  const whereParams: QueryParam[] = [];
  const joins: string[] = [];
  const where: string[] = [];
  const limit = typeof filters.limit === 'number' ? Math.max(1, Math.min(Math.trunc(filters.limit), 50)) : undefined;
  const includeBody = filters.includeBody !== false;
  // Keep list payloads small on the homepage; SUBSTR is enough for plain fallback previews.
  const bodySelect = includeBody ? 's.body' : 'SUBSTR(s.body, 1, 600) AS body';

  if (match) {
    joins.push('INNER JOIN snippet_fts ON snippet_fts.rowid = s.rowid');
    where.push('snippet_fts MATCH ?');
    whereParams.push(match);
  }

  if (tagFilters.length > 0) {
    const placeholders = tagFilters.map(() => '?').join(', ');
    joins.push(
      `INNER JOIN (
         SELECT st_filter.snippetId
         FROM snippet_tag st_filter
         INNER JOIN tag t_filter ON t_filter.id = st_filter.tagId
         WHERE t_filter.slug IN (${placeholders})
         GROUP BY st_filter.snippetId
         HAVING COUNT(DISTINCT t_filter.slug) = ?
       ) tag_filter ON tag_filter.snippetId = s.id`
    );
    joinParams.push(...tagFilters, tagFilters.length);
  }

  const params = [...joinParams, ...whereParams];

  if (limit) {
    params.push(limit);
  }

  const result = await d1
    .prepare(
      `SELECT DISTINCT s.id, s.title, s.slug, ${bodySelect}, s.bodyHtml, s.createdAt, s.updatedAt
       FROM snippet s
       ${joins.join('\n')}
       ${where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''}
       ORDER BY s.createdAt DESC, s.title ASC
       ${limit ? 'LIMIT ?' : ''}`
    )
    .bind(...params)
    .all<SnippetRow>();

  const rows = result.results ?? [];
  const tagsBySnippet = await getTagsForSnippetIds(rows.map((row) => row.id));

  return rows.map((row) => fromRow(row, tagsBySnippet.get(row.id) ?? []));
}

export async function listTags(
  options: {
    query?: string;
    limit?: number;
  } = {}
) {
  const d1 = getD1();
  const params: QueryParam[] = [];
  const where: string[] = [];
  const query = options.query?.trim().toLowerCase();
  const limit = typeof options.limit === 'number' ? Math.max(1, Math.min(Math.trunc(options.limit), 50)) : undefined;

  if (query) {
    where.push('(LOWER(t.name) LIKE ? OR LOWER(t.slug) LIKE ?)');
    params.push(`%${query}%`, `%${query}%`);
  }

  if (limit) {
    params.push(limit);
  }

  const result = await d1
    .prepare(
      `SELECT t.name, t.slug, COUNT(st.snippetId) AS count
       FROM tag t
       INNER JOIN snippet_tag st ON st.tagId = t.id
       ${where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''}
       GROUP BY t.id
       ORDER BY count DESC, t.name ASC
       ${limit ? 'LIMIT ?' : ''}`
    )
    .bind(...params)
    .all<TagRow>();

  return (result.results ?? []).map((row) => ({
    name: row.name,
    slug: row.slug,
    count: Number(row.count ?? 0),
  }));
}

export async function getTagsBySlugs(slugs: string[]) {
  const tagFilters = normalizeTagFilters(slugs);

  if (tagFilters.length === 0) {
    return [];
  }

  const d1 = getD1();
  const placeholders = tagFilters.map(() => '?').join(', ');
  const result = await d1
    .prepare(
      `SELECT t.name, t.slug, COUNT(st.snippetId) AS count
       FROM tag t
       LEFT JOIN snippet_tag st ON st.tagId = t.id
       WHERE t.slug IN (${placeholders})
       GROUP BY t.id`
    )
    .bind(...tagFilters)
    .all<TagRow>();
  const rowsBySlug = new Map(
    (result.results ?? []).map((row) => [
      row.slug,
      {
        name: row.name,
        slug: row.slug,
        count: Number(row.count ?? 0),
      },
    ])
  );

  return tagFilters.map(
    (slug) =>
      rowsBySlug.get(slug) ?? {
        name: slug.replace(/-/g, ' '),
        slug,
        count: 0,
      }
  );
}

export async function getSnippetBySlug(slug: string) {
  const db = getDb();
  const row = await db.select().from(snippet).where(eq(snippet.slug, slug)).get();

  if (!row) {
    return null;
  }

  const tagsBySnippet = await getTagsForSnippetIds([row.id]);

  return {
    ...row,
    tags: tagsBySnippet.get(row.id) ?? [],
  };
}

export async function listAdminSnippets() {
  const db = getDb();
  const rows = await db
    .select({
      id: snippet.id,
      title: snippet.title,
      slug: snippet.slug,
      createdAt: snippet.createdAt,
      updatedAt: snippet.updatedAt,
    })
    .from(snippet)
    .orderBy(desc(snippet.createdAt), snippet.title);
  const tagsBySnippet = await getTagsForSnippetIds(rows.map((row) => row.id));

  return rows.map((row) => ({
    ...row,
    tags: tagsBySnippet.get(row.id) ?? [],
  }));
}

async function assertSlugAvailable(slug: string, exceptId?: string) {
  const db = getDb();
  const existing = await db
    .select({ id: snippet.id })
    .from(snippet)
    .where(exceptId ? and(eq(snippet.slug, slug), ne(snippet.id, exceptId)) : eq(snippet.slug, slug))
    .get();

  if (existing) {
    throw new SlugTakenError(slug);
  }
}

async function replaceSnippetTags(snippetId: string, tags: NormalizedTag[]) {
  const db = getDb();
  const now = new Date();

  await db.delete(snippetTag).where(eq(snippetTag.snippetId, snippetId));

  for (const nextTag of tags) {
    await db
      .insert(tag)
      .values({
        id: crypto.randomUUID(),
        name: nextTag.name,
        slug: nextTag.slug,
        createdAt: now,
      })
      .onConflictDoNothing({ target: tag.slug });

    const tagRow = await db.select({ id: tag.id }).from(tag).where(eq(tag.slug, nextTag.slug)).get();

    if (tagRow) {
      await db.insert(snippetTag).values({ snippetId, tagId: tagRow.id }).onConflictDoNothing();
    }
  }
}

async function renderBodyHtml(body: string) {
  const { renderMarkdown } = await import('@/server/markdown');
  return renderMarkdown(body);
}

export async function persistSnippetBodyHtml(id: string, bodyHtml: string) {
  const db = getDb();
  await db.update(snippet).set({ bodyHtml }).where(eq(snippet.id, id));
}

/** Render + persist HTML for one snippet missing a cache. Safe for free-plan CPU budgets when limited. */
export async function backfillSnippetBodyHtml(limit = 1) {
  const db = getDb();
  const rows = await db
    .select({
      id: snippet.id,
      body: snippet.body,
    })
    .from(snippet)
    .where(isNull(snippet.bodyHtml))
    .orderBy(desc(snippet.updatedAt))
    .limit(Math.max(1, Math.min(Math.trunc(limit), 5)));

  let updated = 0;

  for (const row of rows) {
    const bodyHtml = await renderBodyHtml(row.body);
    await persistSnippetBodyHtml(row.id, bodyHtml);
    updated += 1;
  }

  return { updated, remaining: rows.length === 0 ? 0 : undefined };
}

export async function ensureSnippetBodyHtml(input: { id: string; body: string; bodyHtml: string | null }) {
  if (input.bodyHtml) {
    return input.bodyHtml;
  }

  const bodyHtml = await renderBodyHtml(input.body);
  await persistSnippetBodyHtml(input.id, bodyHtml);
  return bodyHtml;
}

export async function createSnippet(input: { title: string; slug: string; body: string; tags: NormalizedTag[] }) {
  const db = getDb();
  const now = new Date();
  const id = crypto.randomUUID();
  const bodyHtml = await renderBodyHtml(input.body);

  await assertSlugAvailable(input.slug);
  await db.insert(snippet).values({
    id,
    title: input.title,
    slug: input.slug,
    body: input.body,
    bodyHtml,
    createdAt: now,
    updatedAt: now,
  });
  await replaceSnippetTags(id, input.tags);

  return { id, slug: input.slug };
}

export async function updateSnippet(
  currentSlug: string,
  input: {
    title: string;
    slug: string;
    body: string;
    tags: NormalizedTag[];
  }
) {
  const db = getDb();
  const existing = await db.select().from(snippet).where(eq(snippet.slug, currentSlug)).get();

  if (!existing) {
    return null;
  }

  const bodyHtml = input.body === existing.body && existing.bodyHtml ? existing.bodyHtml : await renderBodyHtml(input.body);

  await assertSlugAvailable(input.slug, existing.id);
  await db
    .update(snippet)
    .set({
      title: input.title,
      slug: input.slug,
      body: input.body,
      bodyHtml,
      updatedAt: new Date(),
    })
    .where(eq(snippet.id, existing.id));
  await replaceSnippetTags(existing.id, input.tags);

  return { id: existing.id, slug: input.slug };
}

export async function deleteSnippet(slug: string) {
  const db = getDb();
  const d1 = getD1();
  const existing = await db.select({ id: snippet.id }).from(snippet).where(eq(snippet.slug, slug)).get();

  if (!existing) {
    return false;
  }

  await db.delete(snippetTag).where(eq(snippetTag.snippetId, existing.id));
  await db.delete(snippet).where(eq(snippet.id, existing.id));
  await d1
    .prepare(
      `DELETE FROM tag
       WHERE id NOT IN (SELECT DISTINCT tagId FROM snippet_tag)`
    )
    .run();

  return true;
}
