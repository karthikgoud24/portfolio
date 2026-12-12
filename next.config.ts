import type { NextConfig } from 'next';
const config: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  turbopack: { root: process.cwd() },
  experimental: { optimizePackageImports: ['@react-three/drei', 'lucide-react'] },
};
export default config;
