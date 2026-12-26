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
  // Label typed in Admin → Images → Edit (caption), else couple name; empty = no label shown
  const mosaicLabels = [0, 1, 2].map(i => heroImages[i]?.caption || heroImages[i]?.couple_name || '')

  return (
    <section
      id="hero"
      className="relative overflow-hidden grid grid-cols-1 md:grid-cols-2"
      /* svh tracks the collapsing mobile browser chrome, so the hero never
         leaves a gap or overshoots on a phone. */
      style={{ minHeight: '100svh' }}
    >
      <div className="absolute inset-0" style={{ backgroundImage:`url(${bgSrc})`, backgroundSize:'cover', backgroundPosition:'center 30%', filter:'brightness(0.22) saturate(0.5)' }}/>
      {/* Vertical scrim on phones (text sits over the whole frame), horizontal on desktop (mosaic on the right) */}
      <div className="absolute inset-0 md:hidden" style={{ background:'linear-gradient(180deg, rgba(10,10,10,0.86) 0%, rgba(10,10,10,0.62) 55%, rgba(10,10,10,0.9) 100%)' }}/>
      <div className="absolute inset-0 hidden md:block" style={{ background:'linear-gradient(90deg, rgba(10,10,10,0.92) 35%, rgba(10,10,10,0.15) 100%)' }}/>

      {/* Left content */}
      <div
        className="relative z-10 flex flex-col justify-center px-page md:px-20 pt-28 pb-16 md:pt-32 md:pb-20"
        style={{ animation:'fadeUp 1.2s cubic-bezier(0.16,1,0.3,1) both' }}
      >
        <h1
          className="flex items-center gap-3 mb-6 md:mb-7 text-gold font-jost font-light"
          style={{ fontSize:'clamp(9px,2.4vw,10px)', letterSpacing:'clamp(3px,1.2vw,6px)', textTransform:'uppercase' }}
        >
          <span className="block h-px bg-gold flex-shrink-0" style={{ width:'clamp(24px,7vw,40px)' }}/>
          Wedding Photographers in Hyderabad &amp; Vijayawada
        </h1>

        <p className="font-cormorant font-light mb-6 md:mb-8" style={{ fontSize:'clamp(38px,10vw,65px)', lineHeight:1.02 }}>
          <span className="block text-cream">{settings.hero_title_line1}</span>
          <em className="block italic text-gold">{settings.hero_title_line2}</em>
          <span className="block text-cream">{settings.hero_title_line3}</span>
        </p>

        <p className="font-jost mb-9 md:mb-12 max-w-sm" style={{ fontSize:'clamp(13px,3.4vw,14px)', fontWeight:300, lineHeight:1.9, color:'rgba(250,248,244,0.62)' }}>
          {settings.hero_description || 'We are passionate visual storytellers who craft timeless memories of your most cherished moments.'}
        </p>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-4 md:gap-7">
          <a
            href="#portfolio"
            className="btn-diamond btn-gold bg-gold text-dark font-jost font-medium text-center"
            style={{ fontSize:10, letterSpacing:3, textTransform:'uppercase', padding:'16px clamp(24px,7vw,36px)', textDecoration:'none' }}
          >
            View Our Work
          </a>
          <a href="#about" className="flex items-center gap-3 text-cream nav-link" style={{ fontSize:10, letterSpacing:3, textTransform:'uppercase', textDecoration:'none' }}>
            <span className="flex items-center justify-center w-10 h-10 rounded-full flex-shrink-0" style={{ border:'1px solid rgba(250,248,244,0.3)' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
            </span>
            Our Story
          </a>
        </div>

        {/* Phones don't get the desktop mosaic — a slim swipeable preview keeps the imagery.
          `priority` on these and the desktop set: next/image defaults every image to
          loading="lazy", which is wrong for hero art that is above the fold and is the
          LCP candidate. Both sets use the same three URLs, so this is three preloads. */}
        <div
          className="md:hidden mt-10 flex gap-3 overflow-x-auto no-scrollbar"
          style={{
            scrollSnapType: 'x mandatory',
            scrollPaddingLeft: 'var(--page-x)',
            // Bleed to the screen edges, then pad back in, so the rail
            // scrolls edge-to-edge without breaking the section gutter.
            marginLeft: 'calc(var(--page-x) * -1)',
            marginRight: 'calc(var(--page-x) * -1)',
            paddingLeft: 'var(--page-x)',
            paddingRight: 'var(--page-x)',
          }}
        >
          {mosaicSrcs.map((src, i) => (
            <div key={i} className="relative flex-shrink-0 overflow-hidden rounded-sm" style={{ width:'42vw', aspectRatio:'3/4', scrollSnapAlign:'start' }}>
              <Image src={src} alt={mosaicLabels[i] || 'Wedding photography'} fill sizes="45vw" priority className="object-cover" style={{ filter:'brightness(0.8) saturate(0.75)' }}/>
              <div className="absolute inset-0" style={{ background:'linear-gradient(to top, rgba(10,10,10,0.72) 0%, transparent 55%)' }}/>
              {mosaicLabels[i] && <div className="absolute bottom-2 left-2 right-2 font-cormorant italic text-cream truncate" style={{ fontSize:12, opacity:0.85 }}>{mosaicLabels[i]}</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Right mosaic — desktop only */}
      <div className="hidden md:grid grid-cols-2 grid-rows-2 gap-2 relative z-10 p-20 pl-6 pt-28" style={{ animation:'fadeIn 1.6s ease both 0.3s' }}>
        {mosaicSrcs.map((src, i) => (
          <div key={i} className={`relative overflow-hidden rounded-sm ${i===0?'row-span-2':''}`}>
            <Image src={src} alt={mosaicLabels[i] || 'Wedding photography'} fill sizes="(max-width: 1200px) 25vw, 300px" priority className="object-cover" style={{ filter:'brightness(0.8) saturate(0.75)', transition:'transform 0.7s' }}/>
            <div className="absolute inset-0" style={{ background:'linear-gradient(to top, rgba(10,10,10,0.6) 0%, transparent 50%)' }}/>
            {mosaicLabels[i] && <div className="absolute bottom-3 left-3 right-3 font-cormorant italic text-cream truncate" style={{ fontSize:13, opacity:0.8 }}>{mosaicLabels[i]}</div>}
          </div>
        ))}
      </div>

      <div className="absolute bottom-10 left-20 z-10 hidden md:flex items-center gap-3" style={{ fontSize:9, letterSpacing:4, textTransform:'uppercase', color:'rgba(250,248,244,0.3)' }}>
        <span style={{ width:1, height:40, background:'linear-gradient(to bottom, #F5A623, transparent)', display:'block' }}/>Scroll
      </div>
    </section>
  )
}
