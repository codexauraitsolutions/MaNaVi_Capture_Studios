'use client'
import { SiteImage } from '@/types'
import { telHref } from '@/lib/seo'

const FALLBACK = 'https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2070'

export default function CTASection({ settings, portfolioImage }: {
  settings:       Record<string,string>
  portfolioImage?: SiteImage
}) {
  const bgSrc = portfolioImage?.original_url || FALLBACK

  return (
    <section
      className="px-page relative overflow-hidden text-center"
      style={{ paddingTop:'clamp(88px,16vw,192px)', paddingBottom:'clamp(88px,16vw,192px)' }}
    >
      <div className="absolute inset-0" style={{ backgroundImage:`url(${bgSrc})`, backgroundSize:'cover', backgroundPosition:'center', filter:'brightness(0.18) saturate(0.4)' }}/>
      <div className="absolute inset-0" style={{ background:'rgba(10,10,10,0.65)' }}/>

      <div className="relative reveal" style={{ zIndex:1 }}>
        <div className="flex items-center justify-center gap-3 mb-5" style={{ fontSize:'clamp(9px,2.4vw,10px)', letterSpacing:'clamp(3px,1.2vw,6px)', textTransform:'uppercase', color:'#F5A623' }}>
          <span style={{ width:28, height:1, background:'#F5A623', display:'block', flexShrink:0 }}/>Start Your Story
        </div>
        <h2 className="font-cormorant font-light text-cream mb-7" style={{ fontSize:'clamp(32px,9vw,76px)', lineHeight:1.08 }}>
          Your Wedding Day<br/>Deserves <em className="italic text-gold">Forever Frames</em>
        </h2>
        <p className="font-jost mx-auto mb-10 md:mb-12" style={{ fontSize:'clamp(13px,3.6vw,14px)', fontWeight:300, color:'rgba(250,248,244,0.5)', maxWidth:480, lineHeight:2 }}>
          Limited dates available for {new Date().getFullYear()+1}. Book your wedding photography consultation in Hyderabad or Vijayawada today.
        </p>
        <div style={{ display:'flex', flexWrap:'wrap', alignItems:'center', justifyContent:'center', gap:20 }}>
          <a href="#contact" className="btn-diamond btn-gold bg-gold text-dark font-jost font-medium"
            style={{ fontSize:11, letterSpacing:3, textTransform:'uppercase', padding:'18px clamp(26px,8vw,40px)', textDecoration:'none' }}>
            Book Free Consultation
          </a>
          <a href={telHref(settings.phone1)} style={{ fontSize:11, letterSpacing:3, textTransform:'uppercase', color:'rgba(250,248,244,0.55)', textDecoration:'none' }}>
            {settings.phone1 || 'Call Us'}
          </a>
        </div>
      </div>
    </section>
  )
}
