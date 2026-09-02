'use client'
import Image from 'next/image'
import { SiteImage } from '@/types'

export default function AboutSection({ settings, mainImage, accentImage }: {
  settings: Record<string, string>
  mainImage?: SiteImage
  accentImage?: SiteImage
}) {
  const mainSrc = mainImage?.original_url || 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?q=80&w=800'
  const accentSrc = accentImage?.original_url || 'https://images.unsplash.com/photo-1529636444744-adffc9135a5e?q=80&w=400'

  return (
    <section id="about" className="py-36 px-6 md:px-20 grid grid-cols-1 md:grid-cols-2 gap-24 items-center relative overflow-hidden">
      {/* Watermark */}
      <div className="font-bebas absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none select-none"
        style={{ fontSize: 180, color: 'rgba(255,255,255,0.02)', letterSpacing: 20 }}>STORY</div>

      {/* Images */}
      <div className="relative reveal">
        <div className="relative overflow-hidden rounded-sm group" style={{ aspectRatio: '3/4' }}>
          <Image src={mainSrc} alt="Candid wedding photography by MaNaVi Capture Studios Hyderabad" fill sizes="600px" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            style={{ filter: 'brightness(0.88) saturate(0.8)' }} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(10,10,10,0.4), transparent)' }} />
        </div>
        {/* Accent image */}
        <div className="absolute -bottom-10 -right-10 overflow-hidden rounded-sm" style={{ width: '52%', aspectRatio: '1', border: '6px solid #0A0A0A' }}>
          <Image src={accentSrc} alt="Wedding detail shot by MaNaVi Capture Studios Hyderabad" fill sizes="250px" className="object-cover" style={{ filter: 'saturate(0.7)' }} />
        </div>
        {/* Est badge */}
        <div className="absolute top-7 -left-4 font-bebas bg-gold text-dark"
          style={{ fontSize: 12, letterSpacing: 3, padding: '8px 10px', writingMode: 'vertical-rl' }}>
          EST. 2012
        </div>
      </div>

      {/* Text */}
      <div className="reveal" style={{ transitionDelay: '0.15s' }}>
        <div className="flex items-center gap-3 mb-5" style={{ fontSize: 10, letterSpacing: 6, textTransform: 'uppercase', color: '#F5A623' }}>
          <span style={{ width: 28, height: 1, background: '#F5A623', display: 'block' }} />
          Our Philosophy
        </div>
        <h2 className="font-cormorant font-light leading-tight mb-7" style={{ fontSize: 'clamp(34px,3.5vw,52px)', color: '#FAF8F4' }}>
          {settings.about_title || "We Don't Just Take Pictures — We Preserve Emotions"}
        </h2>
        <p className="font-jost mb-4" style={{ fontSize: 13, fontWeight: 300, lineHeight: 2, color: 'rgba(250,248,244,0.52)' }}>
          {settings.about_text1}
        </p>
        <p className="font-jost mb-9" style={{ fontSize: 13, fontWeight: 300, lineHeight: 2, color: 'rgba(250,248,244,0.52)' }}>
          {settings.about_text2}
        </p>
        <div className="font-cormorant italic text-blue" style={{ fontSize: 34 }}>
          {settings.site_title || 'MaNaVi Capture Studios'}
        </div>
      </div>
    </section>
  )
}
