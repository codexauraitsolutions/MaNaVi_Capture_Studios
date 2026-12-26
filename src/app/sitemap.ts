import { MetadataRoute } from 'next'
import { LANDING_PAGES, SITE } from '@/lib/seo'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE, changeFrequency: 'weekly', priority: 1 },
    ...LANDING_PAGES.map(p => ({ url: `${SITE}/${p.slug}`, changeFrequency: 'monthly' as const, priority: 0.9 })),
  ]
}
