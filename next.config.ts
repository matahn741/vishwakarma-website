import type { NextConfig } from 'next';
import { withSentryConfig } from '@sentry/nextjs/config';
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://vishwakarmadesigns.in';
const nextConfig: NextConfig = {
  images: { remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }] },
  async redirects() { return [{ source: '/:path*', has: [{ type: 'host', value: 'www.vishwakarmadesigns.in' }], destination: `${siteUrl}/:path*`, permanent: true }]; },
  async headers() { return [{ source: '/(.*)', headers: [
    { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: 'geolocation=(self), camera=(), microphone=()' },
    { key: 'Content-Security-Policy', value: "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self' https://api.razorpay.com; img-src 'self' data: https://images.unsplash.com https://*.public.blob.vercel-storage.com; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' https://checkout.razorpay.com; connect-src 'self' https://api.razorpay.com https://*.upstash.io; frame-src https://api.razorpay.com https://checkout.razorpay.com; upgrade-insecure-requests" }
  ] }]; }
};
export default withSentryConfig(nextConfig,{silent:true});

