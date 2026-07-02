import { z } from 'zod';

import { normalizeTags, slugify, type NormalizedTag } from '@/lib/snippet-normalize';

export { normalizeTags, slugify, type NormalizedTag };

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, 'Slug is required.')
  .max(96, 'Slug must be 96 characters or less.')
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'Use lowercase letters, numbers, and single hyphens.',
  });

export const snippetFormSchema = z.object({
  title: z.string().trim().min(1, 'Title is required.').max(140, 'Title must be 140 characters or less.'),
  slug: z.string().trim().toLowerCase().max(96, 'Slug must be 96 characters or less.').optional(),
  tags: z.string().max(600, 'Tags are too long.').optional(),
  body: z.string().trim().min(1, 'Body is required.'),
});

export type SnippetFormInput = z.infer<typeof snippetFormSchema>;

function optionalFormString(formData: FormData, name: string) {
  const value = formData.get(name);

  return typeof value === 'string' ? value : undefined;
}

export function parseSnippetForm(formData: FormData) {
  const parsed = snippetFormSchema.safeParse({
    title: formData.get('title'),
    slug: optionalFormString(formData, 'slug'),
    tags: optionalFormString(formData, 'tags'),
    body: formData.get('body'),
  });

  if (!parsed.success) {
    return parsed;
  }

  const generatedSlug = slugify(parsed.data.slug || parsed.data.title);
  const slug = slugSchema.safeParse(generatedSlug);

  if (!slug.success) {
    return {
      success: false as const,
      error: slug.error,
    };
  }

  return {
    success: true as const,
    data: {
      ...parsed.data,
      slug: slug.data,
      tags: normalizeTags(parsed.data.tags),
    },
  };
}
