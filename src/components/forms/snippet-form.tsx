'use client';

import { useRouter } from '@tanstack/react-router';
import { type FormEvent, useState } from 'react';

import { SubmitButton } from '@/components/forms/submit-button';
import { TagInput } from '@/components/forms/tag-input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { createSnippetFn, updateSnippetFn } from '@/server/functions';
import type { SnippetActionState } from '@/server/snippet-mutations';

type SnippetFormValue = {
  title?: string;
  slug?: string;
  body?: string;
  tags?: string[];
};

export function SnippetForm({
  mode,
  value,
  submitLabel,
}: {
  mode: 'create' | 'edit';
  value?: SnippetFormValue;
  submitLabel: string;
}) {
  const router = useRouter();
  const [state, setState] = useState<SnippetActionState>({});
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    setIsPending(true);
    setState({});

    const payload = {
      title: String(formData.get('title') ?? ''),
      slug: String(formData.get('slug') ?? '') || undefined,
      tags: String(formData.get('tags') ?? '') || undefined,
      body: String(formData.get('body') ?? ''),
    };

    try {
      const result =
        mode === 'create'
          ? await createSnippetFn({ data: payload })
          : await updateSnippetFn({
              data: {
                ...payload,
                currentSlug: value?.slug ?? '',
              },
            });

      if (result.ok) {
        await router.invalidate();

        if (result.redirectTo === '/admin') {
          await router.navigate({ to: '/admin' });
          return;
        }

        await router.navigate({
          to: '/admin/$slug/edit',
          params: {
            slug: 'slug' in result ? result.slug : (value?.slug ?? ''),
          },
        });
        return;
      }

      setState(result.state);
    } catch {
      setState({
        formError: 'The snippet could not be saved. Check your connection and retry.',
      });
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form className='flex flex-col gap-6' onSubmit={handleSubmit}>
      {state.formError ? (
        <Alert className='content-reveal' variant='destructive'>
          <AlertDescription>{state.formError}</AlertDescription>
        </Alert>
      ) : null}
      <FieldGroup>
        <Field data-invalid={Boolean(state.fieldErrors?.title)}>
          <FieldLabel htmlFor='title'>Title</FieldLabel>
          <Input
            aria-invalid={Boolean(state.fieldErrors?.title)}
            defaultValue={value?.title}
            id='title'
            name='title'
            required
          />
          <FieldError errors={state.fieldErrors?.title?.map((message) => ({ message }))} />
        </Field>
        <Field data-invalid={Boolean(state.fieldErrors?.slug)}>
          <FieldLabel htmlFor='slug'>Slug</FieldLabel>
          <Input
            aria-invalid={Boolean(state.fieldErrors?.slug)}
            defaultValue={value?.slug}
            id='slug'
            name='slug'
            placeholder='generated-from-title'
          />
          <FieldDescription>Leave blank on new snippets to generate it from the title.</FieldDescription>
          <FieldError errors={state.fieldErrors?.slug?.map((message) => ({ message }))} />
        </Field>
        <Field data-invalid={Boolean(state.fieldErrors?.tags)}>
          <FieldLabel>Tags</FieldLabel>
          <TagInput defaultTags={value?.tags ?? []} />
          <FieldError errors={state.fieldErrors?.tags?.map((message) => ({ message }))} />
        </Field>
        <Field data-invalid={Boolean(state.fieldErrors?.body)}>
          <FieldLabel htmlFor='body'>Markdown</FieldLabel>
          <Textarea
            aria-invalid={Boolean(state.fieldErrors?.body)}
            className='min-h-112 font-mono text-sm'
            defaultValue={value?.body}
            id='body'
            name='body'
            required
          />
          <FieldError errors={state.fieldErrors?.body?.map((message) => ({ message }))} />
        </Field>
      </FieldGroup>
      <div className='flex justify-end'>
        <SubmitButton pending={isPending} pendingLabel='Saving'>
          {submitLabel}
        </SubmitButton>
      </div>
    </form>
  );
}
