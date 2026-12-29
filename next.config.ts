import type { NextConfig } from 'next';
import { securityHeaders } from './src/lib/security-headers';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // CLAUDE.md already points at the bundled docs, so `next dev` needn't write its own file.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Skim is the whole site until Explore is built.
  redirects: async () => [{ source: '/', destination: '/skim', permanent: false }],
  headers: async () => [{ source: '/:path*', headers: securityHeaders }],
};

export default nextConfig;
