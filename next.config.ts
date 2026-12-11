import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    // The signed-in area renders in the browser only (data lives in localStorage),
    // so its layout opts out of server rendering with `use(browser())`. Automatic
    // instant-navigation validation can't render pages beneath that boundary and
    // reports every route in dev. Validate only segments that export `instant`.
    // Revisit when the NestJS API replaces localStorage and the shell can prerender.
    instantInsights: {
      validationLevel: "manual-warning",
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    // Keep Turbopack scoped to this project (a stray package-lock.json exists higher up on the drive).
    root: path.resolve(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [{ source: "/", destination: "/dashboard", permanent: false }];
  },
};

export default nextConfig;
