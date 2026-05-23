import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';
import type { NextConfig } from 'next';

initOpenNextCloudflareForDev();

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/login',
        destination: 'https://auth.anuragroy.dev/?returnTo=https%3A%2F%2Fsnippets.anuragroy.dev%2Fadmin',
        permanent: false,
      },
    ];
  },
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  allowedDevOrigins: ['192.168.29.27'],
};

export default nextConfig;
