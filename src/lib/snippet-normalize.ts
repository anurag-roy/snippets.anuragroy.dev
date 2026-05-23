export type NormalizedTag = {
  name: string;
  slug: string;
};

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

export function normalizeTags(input: string | string[] | undefined) {
  const rawTags = Array.isArray(input) ? input : (input ?? '').split(/[,\n]/);
  const seen = new Set<string>();
  const tags: NormalizedTag[] = [];

  for (const rawTag of rawTags) {
    const name = rawTag.trim().replace(/\s+/g, ' ').toLowerCase();
    const slug = slugify(name);

    if (!name || !slug || seen.has(slug)) {
      continue;
    }

    seen.add(slug);
    tags.push({ name, slug });
  }

  return tags;
}
