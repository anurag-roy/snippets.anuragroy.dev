import { z } from 'zod';

import { parseSnippetForm } from '@/server/snippet-input';
import { createSnippet, SlugTakenError, updateSnippet } from '@/server/snippets';

export type SnippetActionState = {
  formError?: string;
  fieldErrors?: Partial<Record<'title' | 'slug' | 'tags' | 'body', string[]>>;
};

export type SnippetMutationResult =
  | {
      ok: true;
      slug: string;
    }
  | {
      ok: false;
      state: SnippetActionState;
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

export async function createSnippetFromForm(formData: FormData): Promise<SnippetMutationResult> {
  const parsed = parseSnippetForm(formData);

  if (!parsed.success) {
    return {
      ok: false,
      state: toSnippetActionState(parsed.error),
    };
  }

  try {
    const snippet = await createSnippet(parsed.data);
    return {
      ok: true,
      slug: snippet.slug,
    };
  } catch (error) {
    return {
      ok: false,
      state: mutationError(error),
    };
  }
}

export async function updateSnippetFromForm(currentSlug: string, formData: FormData): Promise<SnippetMutationResult> {
  const parsed = parseSnippetForm(formData);

  if (!parsed.success) {
    return {
      ok: false,
      state: toSnippetActionState(parsed.error),
    };
  }

  try {
    const snippet = await updateSnippet(currentSlug, parsed.data);

    if (!snippet) {
      return {
        ok: false,
        state: {
          formError: 'This snippet no longer exists.',
        },
      };
    }

    return {
      ok: true,
      slug: snippet.slug,
    };
  } catch (error) {
    return {
      ok: false,
      state: mutationError(error),
    };
  }
}
