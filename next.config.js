// next.config.js
// ✅ Added security headers — protects against clickjacking, XSS, sniffing attacks
/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false, // hide the Next.js logo in the corner during development
  images: {
        unoptimized: true, // only if you have image issues

    remotePatterns: [
      { protocol: 'https', hostname: '**.amazonaws.com' },       // S3 uploads
      { protocol: 'https', hostname: '**.cloudfront.net' },      // optional CDN in front of S3
      { protocol: 'https', hostname: 'res.cloudinary.com' },     // legacy images uploaded before S3
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },

  // ✅ Security headers — added to every page
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          // Prevents your site from being loaded in an iframe (stops clickjacking)
          { key: 'X-Frame-Options', value: 'DENY' },
          // Stops browsers from guessing file types (prevents MIME attacks)
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // Controls how much info is sent in the Referrer header
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          // Disables features you don't use (camera, mic, location)
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      // Private pages and data are never stored; public pages use Next.js caching so they load faster
      ...['/admin/:path*', '/api/:path*', '/login'].map(source => ({
        source,
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      })),
    ]
  },
}

module.exports = nextConfig
