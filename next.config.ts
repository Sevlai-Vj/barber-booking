import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  turbopack: { root: import.meta.dirname },
  devIndicators: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
