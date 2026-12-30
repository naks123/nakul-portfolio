import type { NextConfig } from "next";
import { projects } from "./src/content/projects";

// Origins of the live apps embedded on project pages (`liveDemo` in projects.ts),
// so adding a demo there is enough to allow it here.
const demoOrigins = [
  ...new Set(projects.flatMap(({ liveDemo }) => (liveDemo ? [new URL(liveDemo.src).origin] : []))),
];

// Every page is prerendered, so there is no per-request nonce to give the inline
// scripts (the two in layout.tsx and the ones Next.js writes), and script-src
// needs 'unsafe-inline'. The policy still blocks scripts, frames, and requests
// to any origin not listed here, and stops other sites from framing this one.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  `frame-src ${demoOrigins.join(" ") || "'none'"}`,
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

const nextConfig: NextConfig = {
  // Pin the workspace root; otherwise Next walks up and finds an unrelated
  // package-lock.json in the home directory.
  turbopack: { root: __dirname },

  poweredByHeader: false,

  async headers() {
    // `next dev` needs eval and a websocket, so the policy is production only.
    if (process.env.NODE_ENV !== "production") return [];

    return [
      { source: "/(.*)", headers: securityHeaders },
      // Not on the resume: some browsers apply a page policy to their PDF viewer.
      {
        source: "/((?!.*\\.pdf$).*)",
        headers: [{ key: "Content-Security-Policy", value: csp }],
      },
    ];
  },
};

export default nextConfig;
