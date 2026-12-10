import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export: `npm run build` writes a deployable site to `out/`.
  // cacheComponents / partialPrefetching are unsupported with export, so they stay off.
  output: "export",
  images: { unoptimized: true },
  // CSS is NOT inlined: at ~48 KB, `experimental.inlineCss` put it in the HTML three times (the <style>
  // tag plus two copies in the RSC payload, a documented limitation), which cost more parse time than
  // the one cached ~10 KB (gzip) stylesheet request it saved.
  // Tenure ("Present") is computed from the build date so server HTML and client agree.
  env: { BUILD_DATE: new Date().toISOString() },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
