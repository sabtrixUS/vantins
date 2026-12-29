import type { NextConfig } from "next";

// Use conservative build parallelism on constrained shared hosting.
const nextConfig: NextConfig = {
  experimental: {
    cpus: 1,
    webpackMemoryOptimizations: true,
  },
};
export default nextConfig;
