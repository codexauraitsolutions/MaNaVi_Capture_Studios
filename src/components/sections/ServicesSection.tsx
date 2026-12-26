'use client'
import { SERVICES, WEDDING_EVENTS } from '@/lib/services'

/** `withWork` = services that already have photos or clips in the portfolio */
export default function ServicesSection({ withWork }: { withWork: string[] }) {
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
          Weddings First, <em className="italic text-gold">Every Story</em> Welcome
        </h2>
      </div>

      <div className="services-grid">
        {SERVICES.map((s, i) => {
          const hasWork = withWork.includes(s.slug)
          return (
            <div
              key={s.slug}
              className="reveal service-card"
              data-core={s.core || undefined}
              style={{
                transitionDelay:`${(i%3)*0.12}s`,
                padding:'clamp(28px,6vw,44px) clamp(22px,5vw,36px)',
                border:`1px solid ${s.core ? 'rgba(245,166,35,0.28)' : 'rgba(255,255,255,0.05)'}`,
                background: s.core ? 'rgba(245,166,35,0.04)' : 'rgba(255,255,255,0.015)',
                position:'relative', overflow:'hidden',
                display:'flex', flexDirection:'column',
              }}
            >
              <div className="font-bebas absolute top-3 right-6 text-gold pointer-events-none" aria-hidden="true" style={{ fontSize:'clamp(48px,12vw,72px)', opacity:0.07 }}>{String(i+1).padStart(2,'0')}</div>
              <div className="btn-diamond-sm flex items-center justify-center mb-5" aria-hidden="true" style={{ width:48, height:48, background:'linear-gradient(135deg, #F5A623, #C8861A)', fontSize:18, color:'#0A0A0A', flexShrink:0 }}>
                {s.icon}
              </div>
              {s.core && <div style={{ fontSize:9, letterSpacing:3, textTransform:'uppercase', color:'#F5A623', marginBottom:8 }}>Our Speciality</div>}
              <h3 className="font-cormorant text-cream mb-3" style={{ fontSize:'clamp(19px,5vw,22px)', fontWeight:400, lineHeight:1.3 }}>{s.label}</h3>
              <p className="font-jost" style={{ fontSize:'clamp(13px,3.4vw,14px)', fontWeight:300, lineHeight:1.85, color:'rgba(250,248,244,0.5)' }}>{s.description}</p>
              {s.core && (
                <p className="font-jost mt-3" style={{ fontSize:12, fontWeight:300, lineHeight:1.9, color:'rgba(245,166,35,0.75)' }}>{WEDDING_EVENTS.join(' · ')}</p>
              )}
              <a
                href={hasWork ? '#portfolio' : '#contact'}
                onClick={() => { if (hasWork) window.dispatchEvent(new CustomEvent('portfolio:show', { detail: s.slug })) }}
                aria-label={`${hasWork ? 'View our work' : 'Enquire'}: ${s.label}`}
                style={{ marginTop:'auto', paddingTop:22, fontSize:10, letterSpacing:3, textTransform:'uppercase', color:'#F5A623', textDecoration:'none', alignSelf:'flex-start' }}
              >
                {hasWork ? 'View Work →' : 'Enquire →'}
              </a>
            </div>
          )
        })}
      </div>
    </section>
  )
}
