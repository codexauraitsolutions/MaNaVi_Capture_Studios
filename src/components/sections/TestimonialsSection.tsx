'use client'
import { Testimonial } from '@/types'

export default function TestimonialsSection({ testimonials }: { testimonials: Testimonial[] }) {
  return (
    <section id="testimonials" className="py-36 px-6 md:px-20 relative overflow-hidden"
      style={{ background:'linear-gradient(135deg, #0D3D70 0%, #060c16 100%)' }}>
      {/* Big quote */}
      <div className="font-cormorant absolute pointer-events-none select-none"
        style={{ top:-60, left:20, fontSize:380, color:'rgba(245,166,35,0.04)', lineHeight:1 }}>"</div>

      <div className="text-center mb-20 reveal" style={{ position:'relative', zIndex:1 }}>
        <div className="flex items-center justify-center gap-3 mb-4" style={{ fontSize:10, letterSpacing:6, textTransform:'uppercase', color:'#F5A623' }}>
          <span style={{ width:28, height:1, background:'#F5A623', display:'block' }}/>Love Letters
        </div>
        <h2 className="font-cormorant font-light text-white" style={{ fontSize:'clamp(38px,4vw,64px)' }}>
          What Couples <em className="italic text-gold">Say</em>
        </h2>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(280px, 1fr))', gap:28, position:'relative', zIndex:1 }}>
        {testimonials.map((t, i) => (
          <div key={t.id} className="reveal" style={{ transitionDelay:`${i*0.15}s`, padding:'44px 32px', border:'1px solid rgba(245,166,35,0.13)', background:'rgba(10,10,10,0.4)', position:'relative', transition:'border-color 0.3s, transform 0.3s' }}
            onMouseEnter={e=>{ (e.currentTarget as HTMLElement).style.borderColor='rgba(245,166,35,0.35)'; (e.currentTarget as HTMLElement).style.transform='translateY(-4px)' }}
            onMouseLeave={e=>{ (e.currentTarget as HTMLElement).style.borderColor='rgba(245,166,35,0.13)'; (e.currentTarget as HTMLElement).style.transform='translateY(0)' }}>
            {/* Top accent line */}
            <div style={{ position:'absolute', top:0, left:0, width:56, height:2, background:'#F5A623' }}/>

            {/* Avatar */}
            <div style={{ width:56, height:56, borderRadius:'50%', border:'2px solid #F5A623', overflow:'hidden', marginBottom:18, display:'flex', alignItems:'center', justifyContent:'center', background:'#1A5FA8' }}>
              {t.avatar_url
                ? <img src={t.avatar_url} alt={t.couple_name} style={{ width:'100%', height:'100%', objectFit:'cover', filter:'saturate(0.7)' }}/>
                : <span className="font-bebas text-gold" style={{ fontSize:18 }}>
                    {t.couple_name.split('&').map((n:string)=>n.trim()[0]).join('')}
                  </span>
              }
            </div>

            {/* Stars */}
            <div style={{ color:'#F5A623', letterSpacing:3, marginBottom:18, fontSize:14 }}>
              {'★'.repeat(t.rating)}{'☆'.repeat(5-t.rating)}
            </div>

            <p className="font-cormorant italic text-cream" style={{ fontSize:17, lineHeight:1.75, marginBottom:24, opacity:0.82 }}>
              "{t.message}"
            </p>

            <div style={{ fontSize:12, fontWeight:500, letterSpacing:2, textTransform:'uppercase', color:'rgba(245,166,35,0.9)' }}>{t.couple_name}</div>
            <div className="font-jost text-silver" style={{ fontSize:11, marginTop:4, fontWeight:300 }}>
              {t.event_type} · {t.event_date} · {t.location}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
