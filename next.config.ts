import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  
  // Image optimization
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'utfs.io',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
    // Allow unoptimized images in development
    unoptimized: process.env.NODE_ENV === 'development',
  },

  // Compiler optimizations
  compiler: {
    // Remove console logs in production
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn'],
    } : false,
  },

  // Experimental features
  experimental: {
    // Enable optimized package imports
    optimizePackageImports: ['framer-motion', 'gsap', 'lucide-react'],
  },

  // Headers for security and caching
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
      // The prototype demos stay out of search results. They share an origin with /admin, so the
      // policy stops injected markup from running a script; a changed inline script needs its hash
      {
        source: '/demos/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex' },
          {
            key: 'Content-Security-Policy',
            value: [
              "script-src 'self' 'sha256-BoYdILVZAmAQfhxvCgsBo5rtKe9f5WOaIkiGVKr7Y94='",
              "object-src 'none'",
              "base-uri 'none'",
              "connect-src 'none'",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              'font-src https://fonts.gstatic.com',
            ].join('; '),
          },
        ],
      },
      // Cache static assets
      {
        source: '/fonts/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/images/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
    ];
  },

  // Redirects
  async redirects() {
    return [
      // Redirect www to non-www (or vice versa)
      // {
      //   source: '/:path*',
      //   has: [{ type: 'host', value: 'www.jainamshah.com' }],
      //   destination: 'https://jainamshah.com/:path*',
      //   permanent: true,
      // },
    ];
  },
};

export default nextConfig;
