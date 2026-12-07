import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

// A production build must not replace chunks used by a running dev server.
const config = (phase: string): NextConfig => ({
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  images: { unoptimized: true },
  trailingSlash: true,
  ...(phase === PHASE_DEVELOPMENT_SERVER ? { skipTrailingSlashRedirect: true } : {}),
  ...(phase === PHASE_DEVELOPMENT_SERVER
    ? {
        async rewrites() {
          const apiPort = process.env.API_PORT || "8001";
          return [
            { source: "/api/:path*", destination: `http://127.0.0.1:${apiPort}/api/:path*` },
            { source: "/uploads/:path*", destination: `http://127.0.0.1:${apiPort}/api/uploads/:path*` },
          ];
        },
      }
    : {}),
});
export default config;
