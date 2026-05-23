'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { requireAdmin } from '@/server/auth';
import { parseSnippetForm } from '@/server/snippet-input';
import { createSnippet, deleteSnippet, SlugTakenError, updateSnippet } from '@/server/snippets';

export type SnippetActionState = {
  formError?: string;
  fieldErrors?: Partial<Record<'title' | 'slug' | 'tags' | 'body', string[]>>;
};

function toSnippetActionState(error: z.ZodError): SnippetActionState {
  const flattened = error.flatten();

  return {
    formError: flattened.formErrors.at(0),
    fieldErrors: flattened.fieldErrors,
  };
}

function mutationError(error: unknown): SnippetActionState {
  if (error instanceof SlugTakenError) {
    return {
      fieldErrors: {
        slug: [error.message],
      },
    };
  }

  return {
    formError: 'The snippet could not be saved. Check the fields and retry.',
  };
}

export async function createSnippetAction(_state: SnippetActionState, formData: FormData): Promise<SnippetActionState> {
  await requireAdmin();

  const parsed = parseSnippetForm(formData);

  if (!parsed.success) {
    return toSnippetActionState(parsed.error);
  }

  try {
    await createSnippet(parsed.data);
  } catch (error) {
    return mutationError(error);
  }

  revalidatePath('/');
  revalidatePath('/admin');
  redirect('/admin');
}

export async function updateSnippetAction(
  currentSlug: string,
  _state: SnippetActionState,
  formData: FormData
): Promise<SnippetActionState> {
  await requireAdmin();

  const parsed = parseSnippetForm(formData);

  if (!parsed.success) {
    return toSnippetActionState(parsed.error);
  }

  let slug = parsed.data.slug;

  try {
    const result = await updateSnippet(currentSlug, parsed.data);

    if (!result) {
      return { formError: 'This snippet no longer exists.' };
    }

    slug = result.slug;
  } catch (error) {
    return mutationError(error);
  }

  revalidatePath('/');
  revalidatePath(`/${currentSlug}`);
  revalidatePath(`/${slug}`);
  revalidatePath('/admin');
  redirect(`/admin/${slug}/edit`);
}

export async function deleteSnippetAction(slug: string) {
  await requireAdmin();
  await deleteSnippet(slug);

  revalidatePath('/');
  revalidatePath(`/${slug}`);
  revalidatePath('/admin');
  redirect('/admin');
}
