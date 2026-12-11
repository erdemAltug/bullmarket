import type { NextConfig } from 'next';
import path from 'path';

const nextConfig: NextConfig = {
  // PostHog ingest proxy (trailing slash must stay on the rewrite)
  skipTrailingSlashRedirect: true,
  // Avoid Turbopack panic on non-ASCII path segments (e.g. Masaüstü)
  turbopack: {
    root: path.join(__dirname),
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'bullsye.app' },
      { protocol: 'https', hostname: 'www.bullsye.app' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
    ],
  },
  async redirects() {
    return [
      {
        source: '/egitim/teknik-analiz/ai-firsat-skoru-nasil-okunur',
        destination: '/egitim/teknik-analiz/analiz-skoru-nasil-okunur',
        permanent: true,
      },
      {
        source: '/dashboard',
        destination: '/terminal',
        permanent: true,
      },
      {
        source: '/smart-money',
        destination: '/whales',
        permanent: true,
      },
      {
        source: '/smart-money/:path*',
        destination: '/whales',
        permanent: true,
      },
      {
        source: '/us',
        destination: '/nasdaq',
        permanent: true,
      },
      {
        source: '/us/:symbol',
        destination: '/nasdaq/:symbol',
        permanent: true,
      },
      {
        source: '/crypto',
        destination: '/kripto',
        permanent: true,
      },
      {
        source: '/crypto/:symbol',
        destination: '/kripto/:symbol',
        permanent: true,
      },
      {
        source: '/bist/:symbol/',
        destination: '/bist/:symbol',
        permanent: true,
      },
      {
        source: '/nasdaq/:symbol/',
        destination: '/nasdaq/:symbol',
        permanent: true,
      },
      {
        source: '/kripto/:symbol/',
        destination: '/kripto/:symbol',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/og-image.png',
        destination:
          '/api/og?symbol=BULLSYE&price=Terminal&change=LIVE&label=Hit%20The%20Market',
      },
      {
        source: '/ingest/static/:path*',
        destination: 'https://eu-assets.i.posthog.com/static/:path*',
      },
      {
        source: '/ingest/:path*',
        destination: 'https://eu.i.posthog.com/:path*',
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/fonts/:file*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
  experimental: {
    staleTimes: {
      dynamic: 60,
      static: 300,
    },
  },
};

export default nextConfig;
