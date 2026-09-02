'use client'
import Image from 'next/image'
import { SiteImage } from '@/types'

const FALLBACK_BG = 'https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2070&auto=format&fit=crop'
const FALLBACK_MOSAIC = [
  'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=800',
  'https://images.unsplash.com/photo-1532712938310-34cb3982ef74?q=80&w=800',
  'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?q=80&w=800',
]

export default function HeroSection({ settings, heroImages }: {
  settings: Record<string,string>
  heroImages: SiteImage[]
}) {
  const bgSrc = heroImages[0]?.original_url || FALLBACK_BG
  const mosaicSrcs = [
    heroImages[0]?.thumbnail_url || heroImages[0]?.original_url || FALLBACK_MOSAIC[0],
    heroImages[1]?.thumbnail_url || heroImages[1]?.original_url || FALLBACK_MOSAIC[1],
    heroImages[2]?.thumbnail_url || heroImages[2]?.original_url || FALLBACK_MOSAIC[2],
  ]
  const mosaicLabels = [
    heroImages[0]?.couple_name || heroImages[0]?.caption || 'Wedding',
    heroImages[1]?.couple_name || heroImages[1]?.caption || 'Wedding',
    heroImages[2]?.couple_name || heroImages[2]?.caption || 'Wedding',
  ]

  return (
    <section id="hero" className="min-h-screen relative overflow-hidden grid grid-cols-1 md:grid-cols-2">
      <div className="absolute inset-0" style={{ backgroundImage:`url(${bgSrc})`, backgroundSize:'cover', backgroundPosition:'center 30%', filter:'brightness(0.22) saturate(0.5)' }}/>
      <div className="absolute inset-0" style={{ background:'linear-gradient(90deg, rgba(10,10,10,0.92) 35%, rgba(10,10,10,0.15) 100%)' }}/>

      {/* Left content */}
      <div className="relative z-10 flex flex-col justify-center px-8 md:px-20 pt-32 pb-20" style={{ animation:'fadeUp 1.2s cubic-bezier(0.16,1,0.3,1) both' }}>
        <div className="flex items-center gap-3 mb-7 text-gold font-jost font-light" style={{ fontSize:10, letterSpacing:6, textTransform:'uppercase' }}>
          <span className="block w-10 h-px bg-gold"/>Wedding Photographer in Hyderabad
        </div>
        <h1 className="font-cormorant font-light mb-8" style={{ fontSize:'clamp(52px,6vw,65px)', lineHeight:0.95 }}>
          <span className="block text-cream">{settings.hero_title_line1}</span><br></br>
          <em className="block italic text-gold">{settings.hero_title_line2 }</em>
          <span className="block text-cream">{settings.hero_title_line3}</span>
        </h1>
        <p className="font-jost mb-12 max-w-sm" style={{ fontSize:13, fontWeight:300, lineHeight:1.9, color:'rgba(250,248,244,0.55)' }}>
          {settings.hero_description || 'We are passionate visual storytellers who craft timeless memories of your most cherished moments.'}
        </p>
        <div className="flex items-center gap-7">
          <a href="#portfolio" className="btn-diamond btn-gold bg-gold text-dark font-jost font-medium" style={{ fontSize:10, letterSpacing:3, textTransform:'uppercase', padding:'16px 36px', textDecoration:'none' }}>
            View Our Work
          </a>
          <a href="#about" className="flex items-center gap-3 text-cream nav-link" style={{ fontSize:10, letterSpacing:3, textTransform:'uppercase', textDecoration:'none' }}>
            <span className="flex items-center justify-center w-10 h-10 rounded-full" style={{ border:'1px solid rgba(250,248,244,0.3)' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
            </span>
            Our Story
          </a>
        </div>
      </div>

      {/* Right mosaic */}
      <div className="hidden md:grid grid-cols-2 grid-rows-2 gap-2 relative z-10 p-20 pl-6 pt-28" style={{ animation:'fadeIn 1.6s ease both 0.3s' }}>
        {mosaicSrcs.map((src, i) => (
          <div key={i} className={`relative overflow-hidden rounded-sm ${i===0?'row-span-2':''}`}>
            <Image src={src} alt={mosaicLabels[i]} fill sizes="300px" className="object-cover" style={{ filter:'brightness(0.8) saturate(0.75)', transition:'transform 0.7s' }}/>
            <div className="absolute inset-0" style={{ background:'linear-gradient(to top, rgba(10,10,10,0.6) 0%, transparent 50%)' }}/>
            <div className="absolute bottom-3 left-3 font-cormorant italic text-cream" style={{ fontSize:13, opacity:0.8 }}>{mosaicLabels[i]}</div>
          </div>
        ))}
      </div>

      <div className="absolute bottom-10 left-20 z-10 hidden md:flex items-center gap-3" style={{ fontSize:9, letterSpacing:4, textTransform:'uppercase', color:'rgba(250,248,244,0.3)' }}>
        <span style={{ width:1, height:40, background:'linear-gradient(to bottom, #F5A623, transparent)', display:'block' }}/>Scroll
      </div>
    </section>
  )
}
