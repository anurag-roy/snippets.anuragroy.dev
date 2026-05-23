import 'server-only';

import { drizzle } from 'drizzle-orm/d1';
import { cache } from 'react';

import { getRuntimeEnv } from '@/server/env';
import * as schema from '@/server/schema';

export const getD1 = cache(async () => {
  const env = await getRuntimeEnv();
  return env.DB;
});

export const getDb = cache(async () => {
  const d1 = await getD1();
  return drizzle(d1, { schema });
});
