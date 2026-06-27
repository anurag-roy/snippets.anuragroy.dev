import type {} from '../../worker-configuration.d.ts';

declare module 'cloudflare:workers' {
  export const env: Env;
}
