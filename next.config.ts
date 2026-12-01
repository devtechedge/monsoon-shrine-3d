import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Procedural-only scene: no external runtime assets. Keep hardening on.
  poweredByHeader: false,
  agentRules: false,
};

export default nextConfig;
