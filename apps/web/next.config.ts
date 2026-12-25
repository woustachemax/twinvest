import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  compiler: {
    define: { IS_MINIFIED: "true" },
  },
};

export default config;
