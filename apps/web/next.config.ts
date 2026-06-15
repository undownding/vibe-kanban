import type { NextConfig } from "next";

// The Hono API runs as a separate Bun service (it needs bun:sqlite). Next.js
// runs on Node (so Tailwind/PostCSS works) and proxies API traffic to it, so
// the browser sees a single origin.
const apiOrigin = process.env.API_ORIGIN ?? "http://localhost:8001";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${apiOrigin}/api/:path*` },
      { source: "/openapi.json", destination: `${apiOrigin}/openapi.json` },
    ];
  },
};

export default nextConfig;
