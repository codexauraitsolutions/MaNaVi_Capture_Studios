'use client'
import { SiteImage } from '@/types'

const FALLBACK = 'https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2070'

export default function CTASection({ settings, portfolioImage }: {
  settings:       Record<string,string>
  portfolioImage?: SiteImage
}) {
  const bgSrc = portfolioImage?.original_url || FALLBACK

  return (
    <section className="py-48 px-6 md:px-20 relative overflow-hidden text-center">
      <div className="absolute inset-0" style={{ backgroundImage:`url(${bgSrc})`, backgroundSize:'cover', backgroundPosition:'center', filter:'brightness(0.18) saturate(0.4)' }}/>
      <div className="absolute inset-0" style={{ background:'rgba(10,10,10,0.65)' }}/>

      <div className="relative reveal" style={{ zIndex:1 }}>
        <div className="flex items-center justify-center gap-3 mb-5" style={{ fontSize:10, letterSpacing:6, textTransform:'uppercase', color:'#F5A623' }}>
          <span style={{ width:28, height:1, background:'#F5A623', display:'block' }}/>Start Your Story
        </div>
        <h2 className="font-cormorant font-light text-cream mb-7" style={{ fontSize:'clamp(40px,5vw,76px)' }}>
          Your Wedding Day<br/>Deserves <em className="italic text-gold">Forever Frames</em>
        </h2>
        <p className="font-jost mx-auto mb-12" style={{ fontSize:14, fontWeight:300, color:'rgba(250,248,244,0.5)', maxWidth:480, lineHeight:2 }}>
Limited dates available for {new Date().getFullYear()+1}. Book your Hyderabad wedding photography consultation today.        </p>
        <div style={{ display:'flex', flexWrap:'wrap', alignItems:'center', justifyContent:'center', gap:20 }}>
          <a href="#contact" className="btn-diamond bg-gold text-dark font-jost font-medium"
            style={{ fontSize:11, letterSpacing:3, textTransform:'uppercase', padding:'18px 40px', textDecoration:'none', transition:'all 0.2s' }}
            onMouseEnter={e=>(e.currentTarget.style.background='#C8861A')}
            onMouseLeave={e=>(e.currentTarget.style.background='#F5A623')}>
            Book Free Consultation
          </a>
          <a href={`tel:${settings.phone1}`} style={{ fontSize:11, letterSpacing:3, textTransform:'uppercase', color:'rgba(250,248,244,0.55)', textDecoration:'none' }}>
            {settings.phone1 || 'Call Us'}
          </a>
        </div>
      </div>
    </section>
  )
}
