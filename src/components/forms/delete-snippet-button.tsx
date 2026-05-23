'use client';

import { Trash2Icon } from 'lucide-react';

import { deleteSnippetAction } from '@/app/admin/actions';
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

export function DeleteSnippetButton({ slug }: { slug: string }) {
  const action = deleteSnippetAction.bind(null, slug);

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
        <form action={action}>
          <AlertDialogFooter>
            <AlertDialogCancel type='button'>Cancel</AlertDialogCancel>
            <SubmitButton pendingLabel='Deleting' variant='destructive'>
              Delete
            </SubmitButton>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
