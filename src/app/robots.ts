// src/app/robots.ts
// ✅ FIXED: sitemap URL now uses www to match your canonical domain
import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api'],
      },
    ],
    // ✅ Fixed — must match your canonical URL (www)
    sitemap: 'https://www.manavicapturestudios.com/sitemap.xml',
  }
}
