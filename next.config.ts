import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Hides the idle Next.js badge in development. Errors still show.
  devIndicators: false,
};

export default nextConfig;
