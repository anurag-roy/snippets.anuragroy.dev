import { createServerFn } from '@tanstack/react-start';
import { getRequestHeader } from '@tanstack/react-start/server';
import { redirect } from '@tanstack/react-router';
import { cache } from 'react';

export const CENTRAL_AUTH_ORIGIN = 'https://auth.anuragroy.dev';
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

export function getAppOrigin() {
  return DEFAULT_APP_ORIGIN;
}

export function getCentralAuthReturnTo(path: string) {
  const appOrigin = getAppOrigin();
  return new URL(normalizeAppPath(path), appOrigin).toString();
}

export function getLoginRedirectUrl(returnPath = '/admin') {
  const returnTo = getCentralAuthReturnTo(returnPath);
  return `${CENTRAL_AUTH_ORIGIN}/?returnTo=${encodeURIComponent(returnTo)}`;
}

async function fetchCurrentSession(cookie: string) {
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
}

const getCurrentSessionCached = cache(async (cookie: string) => {
  if (!cookie.trim()) {
    return null;
  }

  return fetchCurrentSession(cookie);
});

export const getCurrentSessionFn = createServerFn({ method: 'GET' }).handler(async () => {
  const cookie = getRequestHeader('cookie') ?? '';
  return getCurrentSessionCached(cookie);
});

export async function adminBeforeLoad(returnPath: string) {
  const session = await getCurrentSessionFn();

  if (!session) {
    throw redirect({ href: getLoginRedirectUrl(returnPath) });
  }

  return session;
}
