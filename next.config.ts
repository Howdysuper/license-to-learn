// next.config.ts: builds License to Learn as a fully static site (no server, no database).
// Every route is pre-rendered to HTML in /out so the site keeps working 24/7 on any static host.
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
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
