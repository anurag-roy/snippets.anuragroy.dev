'use client';

import { LoaderCircleIcon } from 'lucide-react';
import { useFormStatus } from 'react-dom';

import { Button } from '@/components/ui/button';

export function SubmitButton({
  children,
  pendingLabel = 'Saving',
  variant,
}: {
  children: React.ReactNode;
  pendingLabel?: string;
  variant?: React.ComponentProps<typeof Button>['variant'];
}) {
  const { pending } = useFormStatus();

  return (
    <Button aria-busy={pending} disabled={pending} type='submit' variant={variant}>
      {pending ? <LoaderCircleIcon aria-hidden='true' className='animate-spin' data-icon='inline-start' /> : null}
      {pending ? pendingLabel : children}
    </Button>
  );
}
