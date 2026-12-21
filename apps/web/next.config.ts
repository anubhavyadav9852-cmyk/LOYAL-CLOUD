import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@loyallp/ui", "@loyallp/types"],
};

export default nextConfig;
