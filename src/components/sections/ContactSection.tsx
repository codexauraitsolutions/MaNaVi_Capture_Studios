'use client'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { EVENT_TYPES } from '@/lib/services'
import { telHref } from '@/lib/seo'

const BUDGETS     = ['Under ₹25,000','₹25,000 – ₹50,000','₹50,000 – ₹1,00,000','Above ₹1,00,000']

const inputStyle: React.CSSProperties = {
  width:'100%', maxWidth:'100%', boxSizing:'border-box', background:'transparent',
  border:'none', borderBottom:'1px solid rgba(255,255,255,0.12)',
  padding:'12px 0', fontSize:13, fontWeight:300, color:'#FAF8F4',
  outline:'none', transition:'border-color 0.2s', borderRadius:0,
  WebkitAppearance:'none', appearance:'none',
}

const labelStyle: React.CSSProperties = {
  display:'block', fontSize:10, letterSpacing:3, textTransform:'uppercase', color:'#8A9BAB', marginBottom:6,
}

export default function ContactSection({ settings }: { settings: Record<string,string> }) {
  const [form, setForm] = useState({
    name:'', email:'', phone:'', event_date:'',
    event_type:'Wedding', venue:'', budget:'', message:'',
  })
  const [loading, setLoading] = useState(false)

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res  = await fetch('/api/inquiries', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(form) })
      const data = await res.json()
      if (data.success) {
        // Lets Google Analytics count inquiries; no personal details are sent
        ;(window as { gtag?: (...a: unknown[]) => void }).gtag?.('event', 'generate_lead', { event_type: form.event_type })
        toast.success("Inquiry sent! We'll be in touch within 24 hours. 🎉")
        setForm({ name:'', email:'', phone:'', event_date:'', event_type:'Wedding', venue:'', budget:'', message:'' })
      } else {
        toast.error(data.message || 'Something went wrong')
      }
    } catch { toast.error('Network error. Please try again.') }
    finally { setLoading(false) }
  }

  const focus = (e: React.FocusEvent<HTMLInputElement|HTMLTextAreaElement>) => { e.target.style.borderBottomColor = '#F5A623' }
  const blur  = (e: React.FocusEvent<HTMLInputElement|HTMLTextAreaElement>) => { e.target.style.borderBottomColor = 'rgba(255,255,255,0.12)' }

  return (
    <section
      id="contact"
      className="px-page grid grid-cols-1 md:grid-cols-2 items-start"
      style={{ paddingTop:'clamp(64px,9vw,112px)', paddingBottom:'clamp(64px,9vw,112px)', gap:'clamp(48px,7vw,96px)' }}
    >
      {/* Info */}
      <div className="reveal">
        <div className="flex items-center gap-3 mb-5" style={{ fontSize:'clamp(9px,2.4vw,10px)', letterSpacing:'clamp(3px,1.2vw,6px)', textTransform:'uppercase', color:'#F5A623' }}>
          <span style={{ width:28, height:1, background:'#F5A623', display:'block', flexShrink:0 }}/>Get In Touch
        </div>
        <h2 className="font-cormorant font-light text-cream mb-7" style={{ fontSize:'clamp(30px,7.5vw,52px)', lineHeight:1.1 }}>
          Let&apos;s Create<br/><em className="italic text-gold">Magic Together</em>
        </h2>
        <p className="font-jost mb-10 md:mb-12 max-w-sm" style={{ fontSize:'clamp(13px,3.4vw,14px)', fontWeight:300, lineHeight:2, color:'rgba(250,248,244,0.48)' }}>
          Tell us about your special day and we&apos;ll craft a plan to capture every precious moment beautifully.
        </p>
        {([
          { icon:'📞', label:'Call Us',  val: settings.phone1,  href: settings.phone1 ? telHref(settings.phone1) : undefined },
          { icon:'✉️', label:'Email Us', val: settings.email,   href: settings.email  ? `mailto:${settings.email}` : undefined },
          { icon:'📍', label:'Based In', val: settings.address, href: undefined },
        ] as const).map(item => item.val && (
          <div key={item.label} style={{ display:'flex', alignItems:'flex-start', gap:'clamp(14px,4vw,20px)', marginBottom:28 }}>
            <div className="btn-diamond-sm flex items-center justify-center" style={{ width:44, height:44, background:'rgba(245,166,35,0.08)', border:'1px solid rgba(245,166,35,0.18)', flexShrink:0, fontSize:18 }}>
              {item.icon}
            </div>
            <div style={{ minWidth:0 }}>
              <div style={{ fontSize:10, letterSpacing:3, textTransform:'uppercase', color:'#8A9BAB', marginBottom:4 }}>{item.label}</div>
              {item.href
                ? <a href={item.href} style={{ fontSize:14, fontWeight:300, color:'#FAF8F4', textDecoration:'none', overflowWrap:'anywhere' }}>{item.val}</a>
                : <div style={{ fontSize:14, fontWeight:300, color:'#FAF8F4', overflowWrap:'anywhere' }}>{item.val}</div>}
            </div>
          </div>
        ))}
      </div>

      {/* Form — two columns on desktop, one below 640px (see .contact-grid) */}
      <form onSubmit={handleSubmit} className="reveal" style={{ transitionDelay:'0.15s', minWidth:0 }}>
        <div className="contact-grid">
          <div style={{ minWidth:0 }}>
            <label htmlFor="c-name" style={labelStyle}>Your Name *</label>
            <input id="c-name" name="name" autoComplete="name" style={inputStyle} placeholder="Full Name" required value={form.name} onChange={e=>set('name',e.target.value)} onFocus={focus} onBlur={blur}/>
          </div>
          <div style={{ minWidth:0 }}>
            <label htmlFor="c-email" style={labelStyle}>Email *</label>
            <input id="c-email" name="email" type="email" inputMode="email" autoComplete="email" style={inputStyle} placeholder="you@email.com" required value={form.email} onChange={e=>set('email',e.target.value)} onFocus={focus} onBlur={blur}/>
          </div>
          <div style={{ minWidth:0 }}>
            <label htmlFor="c-phone" style={labelStyle}>Phone</label>
            <input id="c-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" style={inputStyle} placeholder="+91 98765 43210" value={form.phone} onChange={e=>set('phone',e.target.value)} onFocus={focus} onBlur={blur}/>
          </div>
          <div style={{ minWidth:0 }}>
            <label htmlFor="c-date" style={labelStyle}>Event Date</label>
            <input id="c-date" name="event_date" style={{ ...inputStyle, colorScheme:'dark' }} type="date" value={form.event_date} onChange={e=>set('event_date',e.target.value)} onFocus={focus} onBlur={blur}/>
          </div>
          <div style={{ minWidth:0 }}>
            <label htmlFor="c-type" style={labelStyle}>Event Type</label>
            <select id="c-type" name="event_type" style={{ ...inputStyle, background:'#0A0A0A', cursor:'pointer' }} value={form.event_type} onChange={e=>set('event_type',e.target.value)}>
              {EVENT_TYPES.map(t=><option key={t} value={t} style={{ background:'#1C1C1C' }}>{t}</option>)}
            </select>
          </div>
          <div style={{ minWidth:0 }}>
            <label htmlFor="c-budget" style={labelStyle}>Budget</label>
            <select id="c-budget" name="budget" style={{ ...inputStyle, background:'#0A0A0A', cursor:'pointer' }} value={form.budget} onChange={e=>set('budget',e.target.value)}>
              <option value="" style={{ background:'#1C1C1C' }}>Select range</option>
              {BUDGETS.map(b=><option key={b} value={b} style={{ background:'#1C1C1C' }}>{b}</option>)}
            </select>
          </div>
          <div style={{ gridColumn:'1 / -1', minWidth:0 }}>
            <label htmlFor="c-message" style={labelStyle}>Tell Us Your Story</label>
            <textarea id="c-message" name="message" style={{ ...inputStyle, resize:'vertical', minHeight:88 }} placeholder="Venue, theme, special moments you want captured..." value={form.message} onChange={e=>set('message',e.target.value)} onFocus={focus} onBlur={blur}/>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-diamond btn-gold mt-8 bg-gold text-dark font-jost font-medium w-full"
          style={{ fontSize:11, letterSpacing:3, textTransform:'uppercase', padding:'18px', border:'none', cursor:loading?'not-allowed':'pointer', opacity:loading?0.6:1 }}>
          {loading ? 'Sending...' : 'Send Inquiry →'}
        </button>
      </form>
    </section>
  )
}
