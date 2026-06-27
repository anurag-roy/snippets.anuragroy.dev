import { drizzle } from 'drizzle-orm/d1';

import { getRuntimeEnv } from '@/server/env';
import * as schema from '@/server/schema';

export function getD1() {
  return getRuntimeEnv().DB;
}

export function getDb() {
  return drizzle(getD1(), { schema });
}
