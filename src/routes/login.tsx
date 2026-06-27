import { createFileRoute, redirect } from '@tanstack/react-router';

import { getLoginRedirectUrl } from '@/server/auth';

export const Route = createFileRoute('/login')({
  beforeLoad: () => {
    throw redirect({ href: getLoginRedirectUrl('/admin') });
  },
});
