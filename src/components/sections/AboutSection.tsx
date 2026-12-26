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
    <section
      id="about"
      className="px-page grid grid-cols-1 md:grid-cols-2 items-center relative overflow-hidden"
      style={{ paddingTop:'clamp(72px,12vw,144px)', paddingBottom:'clamp(72px,12vw,144px)', gap:'clamp(72px,8vw,96px)' }}
    >
      {/* Watermark */}
      <div
        className="font-bebas absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none select-none"
        style={{ fontSize:'clamp(90px,18vw,180px)', color:'rgba(255,255,255,0.02)', letterSpacing:'clamp(8px,2vw,20px)' }}
      >
        STORY
      </div>

      {/* Images — inset on phones so the offset accent tile never reaches the screen edge */}
      <div className="relative reveal mr-8 md:mr-0">
        <div className="relative overflow-hidden rounded-sm group" style={{ aspectRatio: '3/4' }}>
          <Image
            src={mainSrc}
            alt="Candid wedding photography by MaNaVi Capture Studios, Hyderabad and Vijayawada"
            fill
            sizes="(max-width: 767px) 78vw, 600px"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            style={{ filter: 'brightness(0.88) saturate(0.8)' }}
          />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(10,10,10,0.4), transparent)' }} />
        </div>

        {/* Accent image */}
        <div
          className="absolute overflow-hidden rounded-sm"
          style={{
            width: '52%', aspectRatio: '1',
            bottom: 'clamp(-40px, -6vw, -24px)',
            right:  'clamp(-40px, -6vw, -24px)',
            border: 'clamp(4px, 1vw, 6px) solid #0A0A0A',
          }}
        >
          <Image src={accentSrc} alt="Wedding detail photographed by MaNaVi Capture Studios" fill sizes="(max-width: 767px) 40vw, 250px" className="object-cover" style={{ filter: 'saturate(0.7)' }} />
        </div>

        {/* Est badge */}
        <div
          className="absolute font-bebas bg-gold text-dark"
          style={{ top: 'clamp(18px,4vw,28px)', left: 'clamp(-14px,-3vw,-10px)', fontSize: 'clamp(10px,2.4vw,12px)', letterSpacing: 3, padding: '8px 10px', writingMode: 'vertical-rl' }}
        >
          EST. 2012
        </div>
      </div>

      {/* Text */}
      <div className="reveal" style={{ transitionDelay: '0.15s' }}>
        <div className="flex items-center gap-3 mb-5" style={{ fontSize: 'clamp(9px,2.4vw,10px)', letterSpacing: 'clamp(3px,1.2vw,6px)', textTransform: 'uppercase', color: '#F5A623' }}>
          <span style={{ width: 28, height: 1, background: '#F5A623', display: 'block', flexShrink: 0 }} />
          Our Philosophy
        </div>
        <h2 className="font-cormorant font-light leading-tight mb-7" style={{ fontSize: 'clamp(30px,7.5vw,52px)', color: '#FAF8F4' }}>
          {settings.about_title || "We Don't Just Take Pictures — We Preserve Emotions"}
        </h2>
        <p className="font-jost mb-4" style={{ fontSize: 'clamp(13px,3.4vw,14px)', fontWeight: 300, lineHeight: 2, color: 'rgba(250,248,244,0.52)' }}>
          {settings.about_text1}
        </p>
        <p className="font-jost mb-9" style={{ fontSize: 'clamp(13px,3.4vw,14px)', fontWeight: 300, lineHeight: 2, color: 'rgba(250,248,244,0.52)' }}>
          {settings.about_text2}
        </p>
        <div className="font-cormorant italic text-blue" style={{ fontSize: 'clamp(24px,6vw,34px)' }}>
          {settings.site_title || 'MaNaVi Capture Studios'}
        </div>
      </div>
    </section>
  )
}
