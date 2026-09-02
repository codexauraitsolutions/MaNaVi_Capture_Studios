'use client'
const STEPS = [
  { n:'01', title:'Discovery Call',    desc:'A relaxed conversation to understand your vision, venue, and the story you want to tell.' },
  { n:'02', title:'Creative Planning', desc:'We scout your venue and craft a shot list tailored to the moments that matter most to you.' },
  { n:'03', title:'The Wedding Day',   desc:'We arrive early, blend in, and capture every genuine emotion as it unfolds naturally.' },
  { n:'04', title:'Artful Editing',    desc:'Each image is individually color-graded. Your gallery is ready within 4–6 weeks.' },
  { n:'05', title:'Album & Delivery',  desc:'Final gallery delivered via private link. Premium albums crafted and shipped to you.' },
]

export default function ProcessSection() {
  return (
    <section id="process" className="py-28 px-6 md:px-20">
      <div className="text-center mb-20 reveal">
        <div className="flex items-center justify-center gap-3 mb-4" style={{ fontSize:10, letterSpacing:6, textTransform:'uppercase', color:'#F5A623' }}>
          <span style={{ width:28, height:1, background:'#F5A623', display:'block' }}/>How We Work
        </div>
      <h2 className="font-cormorant font-light text-cream" style={{ fontSize:'clamp(38px,4vw,64px)' }}>
  Our <em className="italic text-gold">Process</em><br/>Hyderabad Wedding Photography
</h2>
      </div>

      <div style={{ display:'flex', flexDirection:'column', gap:0, maxWidth:900, margin:'0 auto', position:'relative' }}>
        {/* Vertical line */}
        <div style={{ position:'absolute', left:'50%', top:0, bottom:0, width:1, background:'linear-gradient(to bottom, transparent, rgba(245,166,35,0.2) 10%, rgba(245,166,35,0.2) 90%, transparent)', transform:'translateX(-50%)' }}/>

        {STEPS.map((s, i) => (
          <div key={s.n} className="reveal" style={{ transitionDelay:`${i*0.1}s`, display:'flex', alignItems:'center', gap:0, flexDirection: i%2===0 ? 'row' : 'row-reverse' }}>
            <div style={{ flex:1, padding:'32px 40px', textAlign: i%2===0 ? 'right' : 'left' }}>
              <div style={{ fontSize:10, letterSpacing:4, textTransform:'uppercase', color:'#F5A623', marginBottom:8 }}>{s.n}</div>
              <h3 className="font-cormorant text-cream" style={{ fontSize:22, marginBottom:8, fontWeight:400 }}>{s.title}</h3>
              <p className="font-jost text-silver" style={{ fontSize:13, lineHeight:1.9, fontWeight:300 }}>{s.desc}</p>
            </div>
            {/* Center dot */}
            <div style={{ width:40, height:40, borderRadius:'50%', border:'1px solid rgba(245,166,35,0.35)', background:'#0A0A0A', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, zIndex:1 }}>
              <div style={{ width:10, height:10, borderRadius:'50%', background:'#F5A623' }}/>
            </div>
            <div style={{ flex:1 }}/>
          </div>
        ))}
      </div>
    </section>
  )
}
