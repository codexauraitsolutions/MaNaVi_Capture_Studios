'use client'
import { useState } from 'react'
import toast from 'react-hot-toast'

const EVENT_TYPES = ['Wedding','Pre-Wedding Shoot','Engagement','Destination Wedding','Traditional Ceremony']
const BUDGETS     = ['Under ₹25,000','₹25,000 – ₹50,000','₹50,000 – ₹1,00,000','Above ₹1,00,000']

const inputStyle: React.CSSProperties = {
  width:'100%', boxSizing:'border-box', background:'transparent',
  border:'none', borderBottom:'1px solid rgba(255,255,255,0.12)',
  padding:'12px 0', fontSize:13, fontWeight:300, color:'#FAF8F4',
  outline:'none', transition:'border-color 0.2s',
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
        toast.success("Inquiry sent! We'll be in touch within 24 hours. 🎉")
        setForm({ name:'', email:'', phone:'', event_date:'', event_type:'Wedding', venue:'', budget:'', message:'' })
      } else {
        toast.error(data.message || 'Something went wrong')
      }
    } catch { toast.error('Network error. Please try again.') }
    finally { setLoading(false) }
  }

  return (
    <section id="contact" className="py-28 px-6 md:px-20 grid grid-cols-1 md:grid-cols-2 gap-24 items-start">
      {/* Info */}
      <div className="reveal">
        <div className="flex items-center gap-3 mb-5" style={{ fontSize:10, letterSpacing:6, textTransform:'uppercase', color:'#F5A623' }}>
          <span style={{ width:28, height:1, background:'#F5A623', display:'block' }}/>Get In Touch
        </div>
        <h2 className="font-cormorant font-light text-cream mb-7" style={{ fontSize:'clamp(34px,3.5vw,52px)' }}>
          Let's Create<br/><em className="italic text-gold">Magic Together</em>
        </h2>
        <p className="font-jost mb-12 max-w-sm" style={{ fontSize:13, fontWeight:300, lineHeight:2, color:'rgba(250,248,244,0.48)' }}>
          Tell us about your special day and we'll craft a plan to capture every precious moment beautifully.
        </p>
        {[
          { icon:'📞', label:'Call Us',   val: settings.phone1   },
          { icon:'✉️', label:'Email Us',  val: settings.email    },
          { icon:'📍', label:'Based In',  val: settings.address  },
        ].map(item => item.val && (
          <div key={item.label} style={{ display:'flex', alignItems:'flex-start', gap:20, marginBottom:28 }}>
            <div className="btn-diamond-sm flex items-center justify-center" style={{ width:44, height:44, background:'rgba(245,166,35,0.08)', border:'1px solid rgba(245,166,35,0.18)', flexShrink:0, fontSize:18 }}>
              {item.icon}
            </div>
            <div>
              <div style={{ fontSize:10, letterSpacing:3, textTransform:'uppercase', color:'#8A9BAB', marginBottom:4 }}>{item.label}</div>
              <div style={{ fontSize:14, fontWeight:300, color:'#FAF8F4' }}>{item.val}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="reveal" style={{ transitionDelay:'0.15s' }}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'32px 28px' }}>
          <div>
            <label style={{ display:'block', fontSize:10, letterSpacing:3, textTransform:'uppercase', color:'#8A9BAB', marginBottom:6 }}>Your Name *</label>
            <input style={inputStyle} placeholder="Full Name" required value={form.name} onChange={e=>set('name',e.target.value)}
              onFocus={e=>e.target.style.borderBottomColor='#F5A623'} onBlur={e=>e.target.style.borderBottomColor='rgba(255,255,255,0.12)'}/>
          </div>
          <div>
            <label style={{ display:'block', fontSize:10, letterSpacing:3, textTransform:'uppercase', color:'#8A9BAB', marginBottom:6 }}>Email *</label>
            <input style={inputStyle} type="email" placeholder="you@email.com" required value={form.email} onChange={e=>set('email',e.target.value)}
              onFocus={e=>e.target.style.borderBottomColor='#F5A623'} onBlur={e=>e.target.style.borderBottomColor='rgba(255,255,255,0.12)'}/>
          </div>
          <div>
            <label style={{ display:'block', fontSize:10, letterSpacing:3, textTransform:'uppercase', color:'#8A9BAB', marginBottom:6 }}>Phone</label>
            <input style={inputStyle} placeholder="+91 98765 43210" value={form.phone} onChange={e=>set('phone',e.target.value)}
              onFocus={e=>e.target.style.borderBottomColor='#F5A623'} onBlur={e=>e.target.style.borderBottomColor='rgba(255,255,255,0.12)'}/>
          </div>
          <div>
            <label style={{ display:'block', fontSize:10, letterSpacing:3, textTransform:'uppercase', color:'#8A9BAB', marginBottom:6 }}>Wedding Date</label>
            <input style={{ ...inputStyle, colorScheme:'dark' }} type="date" value={form.event_date} onChange={e=>set('event_date',e.target.value)}
              onFocus={e=>e.target.style.borderBottomColor='#F5A623'} onBlur={e=>e.target.style.borderBottomColor='rgba(255,255,255,0.12)'}/>
          </div>
          <div>
            <label style={{ display:'block', fontSize:10, letterSpacing:3, textTransform:'uppercase', color:'#8A9BAB', marginBottom:6 }}>Event Type</label>
            <select style={{ ...inputStyle, background:'#0A0A0A', cursor:'pointer' }} value={form.event_type} onChange={e=>set('event_type',e.target.value)}>
              {EVENT_TYPES.map(t=><option key={t} value={t} style={{ background:'#1C1C1C' }}>{t}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display:'block', fontSize:10, letterSpacing:3, textTransform:'uppercase', color:'#8A9BAB', marginBottom:6 }}>Budget</label>
            <select style={{ ...inputStyle, background:'#0A0A0A', cursor:'pointer' }} value={form.budget} onChange={e=>set('budget',e.target.value)}>
              <option value="" style={{ background:'#1C1C1C' }}>Select range</option>
              {BUDGETS.map(b=><option key={b} value={b} style={{ background:'#1C1C1C' }}>{b}</option>)}
            </select>
          </div>
          <div style={{ gridColumn:'1 / -1' }}>
            <label style={{ display:'block', fontSize:10, letterSpacing:3, textTransform:'uppercase', color:'#8A9BAB', marginBottom:6 }}>Tell Us Your Story</label>
            <textarea style={{ ...inputStyle, resize:'none', height:88 }} placeholder="Venue, theme, special moments you want captured..." value={form.message} onChange={e=>set('message',e.target.value)}
              onFocus={e=>e.target.style.borderBottomColor='#F5A623'} onBlur={e=>e.target.style.borderBottomColor='rgba(255,255,255,0.12)'}/>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-diamond mt-8 bg-gold text-dark font-jost font-medium w-full"
          style={{ fontSize:11, letterSpacing:3, textTransform:'uppercase', padding:'18px', border:'none', cursor:loading?'not-allowed':'pointer', opacity:loading?0.6:1, transition:'all 0.2s' }}>
          {loading ? 'Sending...' : 'Send Inquiry →'}
        </button>
      </form>
    </section>
  )
}
