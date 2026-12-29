import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Public, non-user-specific PWA metadata/assets only. Keep revalidation finite so updated
  // branding or manifest data does not remain stale indefinitely; a week is enough, because
  // browsers used to recheck the manifest every hour and the icons every day.
  async headers() {
    const icons = [
      "/android-chrome-192x192.png", "/android-chrome-512x512.png",
      "/favicon.ico", "/favicon-16x16.png", "/favicon-32x32.png",
      "/icon.png", "/apple-icon.png", "/apple-touch-icon.png",
    ];
    return [
      ...icons.map(source => ({
        source,
        headers: [{ key: "Cache-Control", value: "public, max-age=604800" }],
      })),
      {
        source: "/manifest.webmanifest",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800" }],
      },
    ];
  },

  // The plural /pyqs routes are canonical. Singular exam aliases must redirect without intercepting existing /pyq/[questionId] question links.
  async redirects() {
    return [
      // Preserve legacy practice links and their existing exam/filter query parameters.
      { source: "/practice", destination: "/dashboard/practice", statusCode: 301 },
      { source: "/pyqs/cds/science", destination: "/pyqs/cds/science-technology", statusCode: 301 },
      { source: "/pyqs/cds/2026/science", destination: "/pyqs/cds/2026/science-technology", statusCode: 301 },
      { source: "/pyq/cds/science", destination: "/pyqs/cds/science-technology", statusCode: 301 },
      { source: "/pyq/cds/2026/science", destination: "/pyqs/cds/2026/science-technology", statusCode: 301 },
      { source: "/pyq/cds/:path*", destination: "/pyqs/cds/:path*", statusCode: 301 },
      { source: "/pyq/capf/:path*", destination: "/pyqs/capf/:path*", statusCode: 301 },
    ];
  },
  // Locked monthly-capsule pages live outside /public and are streamed by an entitlement-checked route.
  outputFileTracingIncludes: {
    "/api/monthly-capsule/[edition]/pages/[file]": ["./private/monthly-capsule/**/*"],
  },
  turbopack: {
    root: path.join(__dirname),
  },
};

export default nextConfig;