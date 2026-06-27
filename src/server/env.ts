import { env } from 'cloudflare:workers';

export type AppEnv = {
  DB: D1Database;
  APP_ORIGIN?: string;
};

export function getRuntimeEnv(): AppEnv {
  return env as AppEnv;
}
