// Absolute site URL for metadata. On Vercel the production domain is picked up automatically;
// set NEXT_PUBLIC_SITE_URL to override (e.g. a custom domain).
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:4173");
