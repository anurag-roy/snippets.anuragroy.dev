'use client';

import { useRouter } from '@tanstack/react-router';
import { Trash2Icon } from 'lucide-react';
import { useState } from 'react';

import { SubmitButton } from '@/components/forms/submit-button';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { deleteSnippetFn } from '@/server/functions';

export function DeleteSnippetButton({ slug }: { slug: string }) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  async function handleDelete() {
    setIsPending(true);

    try {
      const result = await deleteSnippetFn({ data: { slug } });
      await router.invalidate();
      await router.navigate({ to: result.redirectTo });
    } finally {
      setIsPending(false);
    }
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant='destructive' />}>
        <Trash2Icon aria-hidden='true' data-icon='inline-start' />
        Delete
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this snippet?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently removes the snippet, tag joins, and search index entry.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel type='button'>Cancel</AlertDialogCancel>
          <SubmitButton onClick={handleDelete} pending={isPending} pendingLabel='Deleting' variant='destructive'>
            Delete
          </SubmitButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
