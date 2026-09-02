'use client'
import { useEffect, useState } from 'react'

const NAV_LINKS = [
  { href:'#about',        label:'About'    },
  { href:'#portfolio',    label:'Portfolio'},
  { href:'#testimonials', label:'Stories'  },
  { href:'#schedule',      label:'Schedule' },
  { href:'#contact',      label:'Contact'  },
]

export default function NavBar({ settings }: { settings: Record<string,string> }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen]         = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <>
    <nav className="px-5 md:px-[60px]" style={{
      position:'fixed', top:0, left:0, right:0, zIndex:200,
      display:'flex', alignItems:'center', justifyContent:'space-between',
      paddingTop: scrolled ? 12 : 16,
      paddingBottom: scrolled ? 12 : 16,
      background: scrolled || open ? 'rgba(10,10,10,0.97)' : 'transparent',
      backdropFilter: scrolled || open ? 'blur(20px)' : 'none',
      borderBottom: scrolled ? '1px solid rgba(245,166,35,0.08)' : 'none',
      transition: 'background 0.3s ease, padding 0.3s ease',
    }}>
      {/* Logo */}
      <div style={{ display:'flex', alignItems:'center', flexShrink:0 }}>
        <img
          src="/logoo.png"
          alt="MaNaVi Capture Studios"
          className="w-[140px] md:w-[260px]"
          style={{ height:'auto', objectFit:'contain' }}
        />
      </div>

      {/* Desktop nav */}
      <ul className="hidden md:flex" style={{ gap:36, listStyle:'none', margin:0, padding:0 }}>
        {NAV_LINKS.map(l => (
          <li key={l.href}>
            <a href={l.href} style={{ fontSize:10, letterSpacing:3, textTransform:'uppercase', color:'rgba(250,248,244,0.55)', textDecoration:'none', transition:'color 0.3s' }}
              onMouseEnter={e=>(e.currentTarget.style.color='#F5A623')}
              onMouseLeave={e=>(e.currentTarget.style.color='rgba(250,248,244,0.55)')}>
              {l.label}
            </a>
          </li>
        ))}
      </ul>

      <a href="#contact" className="hidden md:inline-block" style={{
        clipPath:'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)',
        background:'#F5A623', color:'#0A0A0A',
        fontSize:10, letterSpacing:3, textTransform:'uppercase', fontWeight:500,
        padding:'12px 24px', textDecoration:'none', transition:'background 0.2s',
      }}
        onMouseEnter={e=>(e.currentTarget.style.background='#C8861A')}
        onMouseLeave={e=>(e.currentTarget.style.background='#F5A623')}>
        Book Now
      </a>

      {/* Mobile hamburger */}
      <button
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen(o => !o)}
        className="flex md:hidden"
        style={{
          background:'none', border:'none', padding:8, cursor:'pointer',
          flexDirection:'column', gap:5, zIndex:210,
        }}
      >
        <span style={{ width:24, height:2, background:'#FAF8F4', transition:'transform 0.25s ease', transform: open ? 'translateY(7px) rotate(45deg)' : 'none' }}/>
        <span style={{ width:24, height:2, background:'#FAF8F4', transition:'opacity 0.25s ease', opacity: open ? 0 : 1 }}/>
        <span style={{ width:24, height:2, background:'#FAF8F4', transition:'transform 0.25s ease', transform: open ? 'translateY(-7px) rotate(-45deg)' : 'none' }}/>
      </button>
    </nav>

      {/* Mobile menu overlay */}
      <div
        className="flex md:hidden"
        style={{
          position:'fixed', top:0, left:0, right:0, bottom:0,
          background:'rgba(10,10,10,0.98)', backdropFilter:'blur(20px)',
          flexDirection:'column', alignItems:'center', justifyContent:'center', gap:32,
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          transition:'opacity 0.3s ease',
          zIndex:205,
        }}
      >
        {NAV_LINKS.map(l => (
          <a key={l.href} href={l.href} onClick={() => setOpen(false)}
            style={{ fontSize:16, letterSpacing:3, textTransform:'uppercase', color:'rgba(250,248,244,0.75)', textDecoration:'none' }}>
            {l.label}
          </a>
        ))}
        <a href="#contact" onClick={() => setOpen(false)} style={{
          display:'inline-block', marginTop:12,
          clipPath:'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)',
          background:'#F5A623', color:'#0A0A0A',
          fontSize:12, letterSpacing:3, textTransform:'uppercase', fontWeight:500,
          padding:'14px 30px', textDecoration:'none',
        }}>
          Book Now
        </a>
      </div>
    </>
  )
}
