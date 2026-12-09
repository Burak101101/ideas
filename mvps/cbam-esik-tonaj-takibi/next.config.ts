import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  // CSV exports from brokers can be a few MB
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
};
export default nextConfig;
