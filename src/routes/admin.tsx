import { createFileRoute, Outlet } from '@tanstack/react-router';

import { adminBeforeLoad } from '@/server/auth';

export const Route = createFileRoute('/admin')({
  beforeLoad: async ({ location }) => {
    await adminBeforeLoad(location.pathname);
  },
  component: () => <Outlet />,
});
