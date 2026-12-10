// Absolute site URL for metadataBase, so og:url, og:image, the canonical link, robots and the sitemap
// are production URLs. Set NEXT_PUBLIC_SITE_URL (see .env.example). On Vercel the production domain is
// picked up automatically when it is unset.
const fromEnv =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined);

if (!fromEnv && process.env.NODE_ENV === "production") {
  console.warn("\n⚠ NEXT_PUBLIC_SITE_URL is not set: og:url, og:image and the canonical link will point at localhost.\n");
}

export const SITE_URL = (fromEnv ?? "http://localhost:4173").replace(/\/$/, "");
