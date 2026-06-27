'use client';

import { LoaderCircleIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';

export function SubmitButton({
  children,
  pending = false,
  pendingLabel = 'Saving',
  variant,
  onClick,
}: {
  children: React.ReactNode;
  pending?: boolean;
  pendingLabel?: string;
  variant?: React.ComponentProps<typeof Button>['variant'];
  onClick?: () => void;
}) {
  return (
    <Button
      aria-busy={pending}
      disabled={pending}
      onClick={onClick}
      type={onClick ? 'button' : 'submit'}
      variant={variant}
    >
      {pending ? <LoaderCircleIcon aria-hidden='true' className='animate-spin' data-icon='inline-start' /> : null}
      {pending ? pendingLabel : children}
    </Button>
  );
}
