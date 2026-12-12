import type { NextConfig } from 'next';
const config: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  async redirects() {
    return [
      {
        source: '/projects/rag-agent',
        destination: '/projects/visionforge-ai#rag-agent',
        permanent: true,
      },
      { source: '/projects/energymap', destination: '/explore#projects', permanent: false },
    ];
  },
  turbopack: { root: process.cwd() },
  experimental: { optimizePackageImports: ['@react-three/drei', 'lucide-react'] },
};
export default config;
