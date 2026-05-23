'use client';

import { useActionState } from 'react';

import type { SnippetActionState } from '@/app/admin/actions';
import { SubmitButton } from '@/components/forms/submit-button';
import { TagInput } from '@/components/forms/tag-input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

type SnippetFormAction = (state: SnippetActionState, formData: FormData) => Promise<SnippetActionState>;

type SnippetFormValue = {
  title?: string;
  slug?: string;
  body?: string;
  tags?: string[];
};

export function SnippetForm({
  action,
  value,
  submitLabel,
}: {
  action: SnippetFormAction;
  value?: SnippetFormValue;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, {});

  return (
    <form action={formAction} className='flex flex-col gap-6'>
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
            className='min-h-[28rem] font-mono text-sm'
            defaultValue={value?.body}
            id='body'
            name='body'
            required
          />
          <FieldError errors={state.fieldErrors?.body?.map((message) => ({ message }))} />
        </Field>
      </FieldGroup>
      <div className='flex justify-end'>
        <SubmitButton pendingLabel='Saving'>{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
