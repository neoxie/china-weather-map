import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable standalone output for optimal Docker builds
  output: 'standalone',

  // Optional: Configure if you have static assets that need special handling
  // experimental: {
  //   outputFileTracingExcludes: {
  //     '*': ['./public/**/*'],
  //   },
  // },
};

export default nextConfig;
