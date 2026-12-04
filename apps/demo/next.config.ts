import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  async redirects() {
    return [{ source: "/demo", destination: "/pilot", permanent: true }];
  },
};

export default nextConfig;
