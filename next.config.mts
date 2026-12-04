import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const __dirname = dirname(fileURLToPath(import.meta.url));

const SESSION_TOKEN = "session_token_ailene";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  images: {
    unoptimized: true,
    // Meta Ads creative thumbnails, served from its own CDN with signed URLs.
    remotePatterns: [
      { protocol: "https", hostname: "**.fbcdn.net" },
      { protocol: "https", hostname: "**.facebook.com" },
    ],
  },
  async headers() {
    return [
      {
        // Force revalidation so a cookie-dependent response never gets served stale.
        source: "/:all*",
        has: [
          {
            type: "header",
            key: "host",
            value: "(biz|os).(ailene.id|example.com).*",
          },
        ],
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, must-revalidate",
          },
        ],
      },
      {
        // Static media from public/ (overrides the rule above, last match wins); rename a file when replacing it, since browsers keep it for 30 days.
        source: "/:file(.*\\.(?:avif|webp|png|jpe?g|svg|ico|mp4|woff2))",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // No session cookie on os -> bounce to /auth/login, but page routes only: _next and any file with an extension must stay fetchable or the login page loads bare.
      {
        source: "/:path((?!api|auth|_next|.*\\.).*)",
        has: [
          {
            type: "header",
            key: "host",
            value: "os.(ailene.id|example.com).*",
          },
        ],
        missing: [
          {
            type: "cookie",
            key: SESSION_TOKEN,
          },
        ],
        destination: "/auth/login",
        basePath: false,
        permanent: false,
      },
      // Already signed in -> don't show the login page again; clear-session is exempt since it must run with a cookie.
      {
        source: "/auth((?!/clear-session).*)",
        has: [
          {
            type: "header",
            key: "host",
            value: "os.(ailene.id|example.com).*",
          },
          {
            type: "cookie",
            key: SESSION_TOKEN,
          },
        ],
        destination: "/",
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        // Prevent direct path access to route group directories.
        {
          source: "/(os|api|biz)",
          destination: "/_not-found/page",
        },
      ],
      afterFiles: [
        // Any subdomain (os.ailene.id, api.ailene.id, tenant.ailene.id, ...) -> route into its matching folder.
        {
          source: "/:path*",
          has: [
            {
              type: "header",
              key: "host",
              value: "(?<subdomain>[^.]+).(ailene.id|example.com).*",
            },
          ],
          destination: "/:subdomain/:path*",
        },
        // Bare apex domain -> the marketing site.
        {
          source: "/:path*",
          has: [
            {
              type: "header",
              key: "host",
              value: "(ailene.id|example.com).*",
            },
          ],
          destination: "/biz/:path*",
        },
      ],
    };
  },
  // Let local dev subdomains (biz.example.com, tenant.example.com, ...) talk to this dev server (CORS for HMR etc.).
  allowedDevOrigins: ["biz.example.com", "*.example.com"],
  experimental: {
    serverActions: {
      // Private quotation attachments and locked PDFs are limited to 8 MB before base64 encoding.
      bodySizeLimit: "12mb",
      // Only accept Server Action submissions from the known hosts.
      allowedOrigins: [
        "ailene.id",
        "*.ailene.id",
        "example.com",
        "*.example.com",
      ],
    },
  },
};

export default nextConfig;
