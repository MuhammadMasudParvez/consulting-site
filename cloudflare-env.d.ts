import type { D1Database as _D1, KVNamespace as _KV, Fetcher as _Fetcher } from "@cloudflare/workers-types";

declare global {
  type D1Database = _D1;
  type KVNamespace = _KV;
  interface CloudflareEnv {
    DB: _D1;
    MEDIA: _KV;
    ASSETS: _Fetcher;
    /** Secret added to every password hash. Set by the deploy script. */
    AUTH_PEPPER?: string;
    /** One-time code for creating the first admin account. Set by the deploy script. */
    SETUP_CODE?: string;
  }
}
export {};
