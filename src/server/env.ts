import 'server-only';

import { getCloudflareContext } from '@opennextjs/cloudflare';

export type AppEnv = {
  DB: D1Database;
  APP_ORIGIN?: string;
};

export async function getRuntimeEnv() {
  try {
    return (await getCloudflareContext({ async: true })).env as AppEnv;
  } catch {
    const env = process.env as unknown as AppEnv;

    if (!env.DB) {
      throw new Error(
        'Cloudflare D1 binding DB is unavailable. Run through OpenNext/Wrangler or configure the DB binding.'
      );
    }

    return env;
  }
}
