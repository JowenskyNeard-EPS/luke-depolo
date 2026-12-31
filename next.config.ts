import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

// This computer's own addresses on the local network, so a phone on the same Wi-Fi can open the dev server.
// Next.js blocks its dev files for any other host, and the page then never starts. Development only.
const localNetworkAddresses = Object.values(networkInterfaces())
  .flatMap((addresses) => addresses ?? [])
  .filter((address) => address.family === "IPv4" && !address.internal)
  .map((address) => address.address);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Hides the idle Next.js badge in development. Errors still show.
  devIndicators: false,
  allowedDevOrigins: localNetworkAddresses,
};

export default nextConfig;
