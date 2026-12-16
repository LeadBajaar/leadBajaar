import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets a second dev server or a build use its own folder (NEXT_DIST_DIR=.next-check) without touching a running one.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  /* config options here */
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true, // Temporarily ignore TS errors during build
  },
};

export default nextConfig;
