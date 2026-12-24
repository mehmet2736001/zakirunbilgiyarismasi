// Optional runtime secrets configured via Cloudflare Dashboard (Settings -> Variables and Secrets)
// or `.dev.vars` locally. Merged with Wrangler-generated `Env` in worker-configuration.d.ts.
interface Env {
  TURSO_DATABASE_URL?: string;
  TURSO_AUTH_TOKEN?: string;
}
