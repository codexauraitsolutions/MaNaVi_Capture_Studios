'use client'
import { Package } from '@/types'

const ICONS = ['▶','🎬','📷','🛡','✏','✈']

export default function ServicesSection({ packages }: { packages: Package[] }) {
  return (
    <section id="services" className="py-28 px-6 md:px-20" style={{ background:'linear-gradient(180deg, transparent, rgba(26,95,168,0.04) 50%, transparent)' }}>
      <div className="text-center mb-20 reveal">
        <div className="flex items-center justify-center gap-3 mb-4" style={{ fontSize:10, letterSpacing:6, textTransform:'uppercase', color:'#F5A623' }}>
          <span style={{ width:28, height:1, background:'#F5A623', display:'block' }}/>
          What We Offer
        </div>
      <h2 className="font-cormorant font-light text-cream" style={{ fontSize:'clamp(38px,4vw,64px)' }}>
  Wedding Photography <em className="italic text-gold">Packages</em><br/>in Hyderabad
</h2>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(280px, 1fr))', gap:1 }}>
        {packages.map((pkg, i) => (
          <div key={pkg.id} className="reveal" style={{ transitionDelay:`${(i%3)*0.12}s`, padding:'56px 36px', border:'1px solid rgba(255,255,255,0.05)', background:'rgba(255,255,255,0.015)', position:'relative', overflow:'hidden', transition:'border-color 0.3s, transform 0.3s' }}
            onMouseEnter={e=>{ (e.currentTarget as HTMLElement).style.borderColor='rgba(245,166,35,0.25)'; (e.currentTarget as HTMLElement).style.transform='translateY(-4px)' }}
            onMouseLeave={e=>{ (e.currentTarget as HTMLElement).style.borderColor='rgba(255,255,255,0.05)'; (e.currentTarget as HTMLElement).style.transform='translateY(0)' }}>
            {/* Number watermark */}
            <div className="font-bebas absolute top-3 right-6 text-gold pointer-events-none" style={{ fontSize:72, opacity:0.07 }}>{String(i+1).padStart(2,'0')}</div>
            {/* Icon */}
            <div className="btn-diamond-sm flex items-center justify-center mb-5" style={{ width:48, height:48, background:'linear-gradient(135deg, #F5A623, #C8861A)', fontSize:18, color:'#0A0A0A' }}>
              {ICONS[i] || '📷'}
            </div>
            <h3 className="font-cormorant text-cream mb-3" style={{ fontSize:22, fontWeight:400, lineHeight:1.3 }}>{pkg.name}</h3>
            <p className="font-jost mb-5" style={{ fontSize:13, fontWeight:300, lineHeight:1.85, color:'rgba(250,248,244,0.42)' }}>{pkg.description}</p>
            <div className="font-bebas text-gold" style={{ fontSize:32, letterSpacing:2 }}>
              {pkg.price_display}
              <span className="font-jost text-silver" style={{ fontSize:11, fontWeight:300, letterSpacing:2, marginLeft:8 }}>{pkg.price_suffix}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
