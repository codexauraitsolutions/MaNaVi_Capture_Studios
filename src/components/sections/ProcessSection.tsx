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
    <section
      id="process"
      className="px-page"
      style={{ paddingTop:'clamp(64px,9vw,112px)', paddingBottom:'clamp(64px,9vw,112px)' }}
    >
      <div className="text-center mb-14 md:mb-20 reveal">
        <div className="flex items-center justify-center gap-3 mb-4" style={{ fontSize:'clamp(9px,2.4vw,10px)', letterSpacing:'clamp(3px,1.2vw,6px)', textTransform:'uppercase', color:'#F5A623' }}>
          <span style={{ width:28, height:1, background:'#F5A623', display:'block', flexShrink:0 }}/>How We Work
        </div>
        <h2 className="font-cormorant font-light text-cream" style={{ fontSize:'clamp(32px,8vw,64px)', lineHeight:1.08 }}>
          Our <em className="italic text-gold">Process</em><br/>Hyderabad &amp; Vijayawada Weddings
        </h2>
      </div>

      {/* Zig-zag on desktop; on phones the stylesheet folds this into a single
          left-hand rail, because two 50% columns leave ~120px per side. */}
      <div className="process-rail">
        <div className="process-line" />

        {STEPS.map((s, i) => (
          <div key={s.n} className="process-row reveal" data-side={i % 2 === 0 ? 'l' : 'r'} style={{ transitionDelay:`${i*0.1}s` }}>
            <div className="process-text">
              <div style={{ fontSize:10, letterSpacing:4, textTransform:'uppercase', color:'#F5A623', marginBottom:8 }}>{s.n}</div>
              <h3 className="font-cormorant text-cream" style={{ fontSize:'clamp(19px,5vw,22px)', marginBottom:8, fontWeight:400 }}>{s.title}</h3>
              <p className="font-jost text-silver" style={{ fontSize:'clamp(13px,3.4vw,14px)', lineHeight:1.9, fontWeight:300 }}>{s.desc}</p>
            </div>

            <div className="process-dot">
              <div style={{ width:10, height:10, borderRadius:'50%', background:'#F5A623' }}/>
            </div>

            <div className="process-spacer" />
          </div>
        ))}
      </div>
    </section>
  )
}
