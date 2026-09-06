'use client'
import { Package } from '@/types'

const ICONS = ['▶','🎬','📷','🛡','✏','✈']

export default function ServicesSection({ packages }: { packages: Package[] }) {
  return (
    <section
      id="services"
      className="px-page"
      style={{
        paddingTop:'clamp(64px,9vw,112px)', paddingBottom:'clamp(64px,9vw,112px)',
        background:'linear-gradient(180deg, transparent, rgba(26,95,168,0.04) 50%, transparent)',
      }}
    >
      <div className="text-center mb-14 md:mb-20 reveal">
        <div className="flex items-center justify-center gap-3 mb-4" style={{ fontSize:'clamp(9px,2.4vw,10px)', letterSpacing:'clamp(3px,1.2vw,6px)', textTransform:'uppercase', color:'#F5A623' }}>
          <span style={{ width:28, height:1, background:'#F5A623', display:'block', flexShrink:0 }}/>
          What We Offer
        </div>
        <h2 className="font-cormorant font-light text-cream" style={{ fontSize:'clamp(32px,8vw,64px)', lineHeight:1.08 }}>
          Wedding Photography <em className="italic text-gold">Packages</em><br/>in Hyderabad
        </h2>
      </div>

      <div className="card-grid" style={{ gap:1 }}>
        {packages.map((pkg, i) => (
          <div
            key={pkg.id}
            className="reveal service-card"
            style={{
              transitionDelay:`${(i%3)*0.12}s`,
              padding:'clamp(36px,8vw,56px) clamp(22px,6vw,36px)',
              border:'1px solid rgba(255,255,255,0.05)',
              background:'rgba(255,255,255,0.015)',
              position:'relative', overflow:'hidden',
            }}
          >
            {/* Number watermark */}
            <div className="font-bebas absolute top-3 right-6 text-gold pointer-events-none" style={{ fontSize:'clamp(48px,12vw,72px)', opacity:0.07 }}>{String(i+1).padStart(2,'0')}</div>
            {/* Icon */}
            <div className="btn-diamond-sm flex items-center justify-center mb-5" style={{ width:48, height:48, background:'linear-gradient(135deg, #F5A623, #C8861A)', fontSize:18, color:'#0A0A0A', flexShrink:0 }}>
              {ICONS[i] || '📷'}
            </div>
            <h3 className="font-cormorant text-cream mb-3" style={{ fontSize:'clamp(19px,5vw,22px)', fontWeight:400, lineHeight:1.3 }}>{pkg.name}</h3>
            <p className="font-jost mb-5" style={{ fontSize:'clamp(13px,3.4vw,14px)', fontWeight:300, lineHeight:1.85, color:'rgba(250,248,244,0.42)' }}>{pkg.description}</p>
            <div className="font-bebas text-gold" style={{ fontSize:'clamp(26px,7vw,32px)', letterSpacing:2 }}>
              {pkg.price_display}
              <span className="font-jost text-silver" style={{ fontSize:11, fontWeight:300, letterSpacing:2, marginLeft:8 }}>{pkg.price_suffix}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
