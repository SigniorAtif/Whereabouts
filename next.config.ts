import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    // Names the service worker's cache, so each deploy starts a fresh one.
    NEXT_PUBLIC_BUILD: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 12) ?? String(Date.now()),
    // Google only signs people in on origins it knows, and a preview URL never is
    // one. Previews run the demo instead, which also keeps them off live data.
    NEXT_PUBLIC_DEMO: process.env.VERCEL_ENV === "preview" ? "1" : "",
  },
  headers: async () => [
    {
      source: "/sw.js",
      headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }],
    },
  ],
  cacheComponents: true,
  partialPrefetching: true,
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
