import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sentry is wired via @sentry/nextjs withSentryConfig in production;
  // kept plain here so the app runs without a DSN in local dev.
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
};

export default nextConfig;
