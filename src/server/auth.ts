import 'server-only';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';

import { getRuntimeEnv } from '@/server/env';

const CENTRAL_AUTH_ORIGIN = 'https://auth.anuragroy.dev';
const DEFAULT_APP_ORIGIN = 'https://snippets.anuragroy.dev';

export type CentralAuthSession =
  | {
      authenticated: true;
      user: {
        id: string;
        email: string;
        name: string;
      };
      session: {
        id: string;
        expiresAt: string | null;
      };
    }
  | {
      authenticated: false;
    };

export type AuthenticatedSession = Extract<CentralAuthSession, { authenticated: true }>;

function normalizeAppPath(path: string) {
  if (!path.startsWith('/')) {
    return '/';
  }

  return path;
}

export async function getAppOrigin() {
  try {
    const env = await getRuntimeEnv();
    return env.APP_ORIGIN ?? DEFAULT_APP_ORIGIN;
  } catch {
    return process.env.APP_ORIGIN ?? DEFAULT_APP_ORIGIN;
  }
}

export async function getCentralAuthReturnTo(path: string) {
  const appOrigin = await getAppOrigin();
  return new URL(normalizeAppPath(path), appOrigin).toString();
}

export const getCurrentSession = cache(async () => {
  const requestHeaders = await headers();
  const cookie = requestHeaders.get('cookie') ?? '';
  const response = await fetch(`${CENTRAL_AUTH_ORIGIN}/api/session`, {
    headers: {
      cookie,
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as CentralAuthSession;

  return payload.authenticated ? payload : null;
});

export async function requireAdmin(returnPath = '/admin') {
  const currentSession = await getCurrentSession();

  if (!currentSession) {
    const returnTo = await getCentralAuthReturnTo(returnPath);
    redirect(`${CENTRAL_AUTH_ORIGIN}/?returnTo=${encodeURIComponent(returnTo)}`);
  }

  return currentSession;
}
