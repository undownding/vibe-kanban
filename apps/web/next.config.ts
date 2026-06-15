import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // bun:sqlite is a native Bun module; keep it external so Next doesn't try to
  // bundle it. The app must be run with `bun --bun next ...`.
  serverExternalPackages: ["bun:sqlite"],
  // Expose the OpenAPI spec at the root `/openapi.json`; the Hono app serves it
  // under the `/api/*` mount, so rewrite the nice URL onto it.
  async rewrites() {
    return [{ source: "/openapi.json", destination: "/api/openapi.json" }];
  },
};

export default nextConfig;
