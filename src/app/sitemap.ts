import { MetadataRoute } from 'next'

// ============================================================
// ✅ SITEMAP — Generates https://manavicapturestudios.com/sitemap.xml
// NOTE: Do NOT use anchor links like /#about — Google ignores them
// Only add REAL separate page URLs here
// ============================================================

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://www.manavicapturestudios.com' // ✅ use www consistently

  return [
    {
      // ✅ Homepage — highest priority
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    // ─────────────────────────────────────────────
    // Uncomment these ONLY when you create actual
    // separate pages at these URLs in future:
    // ─────────────────────────────────────────────
    // {
    //   url: `${baseUrl}/wedding-photography`,
    //   lastModified: new Date(),
    //   changeFrequency: 'monthly',
    //   priority: 0.9,
    // },
    // {
    //   url: `${baseUrl}/pre-wedding-shoot`,
    //   lastModified: new Date(),
    //   changeFrequency: 'monthly',
    //   priority: 0.9,
    // },
    // {
    //   url: `${baseUrl}/cinematic-films`,
    //   lastModified: new Date(),
    //   changeFrequency: 'monthly',
    //   priority: 0.8,
    // },
    // {
    //   url: `${baseUrl}/packages`,
    //   lastModified: new Date(),
    //   changeFrequency: 'monthly',
    //   priority: 0.8,
    // },
    // {
    //   url: `${baseUrl}/gallery`,
    //   lastModified: new Date(),
    //   changeFrequency: 'weekly',
    //   priority: 0.7,
    // },
    // {
    //   url: `${baseUrl}/blog`,
    //   lastModified: new Date(),
    //   changeFrequency: 'weekly',
    //   priority: 0.7,
    // },
    // {
    //   url: `${baseUrl}/contact`,
    //   lastModified: new Date(),
    //   changeFrequency: 'yearly',
    //   priority: 0.6,
    // },
  ]
}
