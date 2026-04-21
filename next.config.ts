import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Disable Turbopack — avoids VAR_MODULE_GLOBAL_ERROR panic in Next.js 16
  turbopack: undefined,
};

export default nextConfig;
