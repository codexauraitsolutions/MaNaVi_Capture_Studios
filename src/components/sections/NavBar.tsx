'use client'
import { useEffect, useState } from 'react'
import { telHref } from '@/lib/seo'

const NAV_LINKS = [
  { href:'#about',        label:'About'    },
  { href:'#services',     label:'Services' },
  { href:'#portfolio',    label:'Portfolio'},
  { href:'#testimonials', label:'Stories'  },
  { href:'#schedule',     label:'Schedule' },
  { href:'#contact',      label:'Contact'  },
]

/** Pages other than the homepage pass their own links and `home` */
export default function NavBar({ settings, links = NAV_LINKS, home = '#hero' }: { settings: Record<string,string>; links?: { href: string; label: string }[]; home?: string }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen]         = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60)
    fn()
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', esc)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', esc) }
  }, [open])

  // Anything wider than a phone always shows the full bar, so a menu left
  // open while rotating/resizing doesn't strand an invisible overlay.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const fn = () => { if (mq.matches) setOpen(false) }
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])

  return (
    <>
      <nav className="px-page" style={{
        position:'fixed', top:0, left:0, right:0, zIndex:200,
        display:'flex', alignItems:'center', justifyContent:'space-between', gap:12,
        paddingTop: scrolled ? 10 : 14,
        paddingBottom: scrolled ? 10 : 14,
        background: scrolled || open ? 'rgba(10,10,10,0.97)' : 'transparent',
        backdropFilter: scrolled || open ? 'blur(20px)' : 'none',
        WebkitBackdropFilter: scrolled || open ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(245,166,35,0.08)' : 'none',
        transition: 'background 0.3s ease, padding 0.3s ease',
        paddingLeft: 'max(var(--page-x), env(safe-area-inset-left))',
        paddingRight: 'max(var(--page-x), env(safe-area-inset-right))',
      }}>
        {/* Logo */}
        <a href={home} style={{ display:'flex', alignItems:'center', flexShrink:0, minWidth:0 }} aria-label="MaNaVi Capture Studios — home">
          <img
            src="/logoo.png"
            alt="MaNaVi Capture Studios"
            style={{ width:'clamp(130px, 20vw, 260px)', height:'auto', objectFit:'contain', display:'block' }}
          />
        </a>

        {/* Desktop nav */}
        <ul className="hidden lg:flex" style={{ gap:'clamp(18px, 2.6vw, 36px)', listStyle:'none', margin:0, padding:0 }}>
          {links.map(l => (
            <li key={l.href}>
              <a href={l.href} className="nav-link" style={{ fontSize:10, letterSpacing:3, textTransform:'uppercase', color:'rgba(250,248,244,0.55)', textDecoration:'none', whiteSpace:'nowrap' }}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <a href="#contact" className="hidden lg:inline-block btn-gold" style={{
          clipPath:'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)',
          background:'#F5A623', color:'#0A0A0A',
          fontSize:10, letterSpacing:3, textTransform:'uppercase', fontWeight:500,
          padding:'12px clamp(16px, 2vw, 24px)', textDecoration:'none', whiteSpace:'nowrap', flexShrink:0,
        }}>
          Book Now
        </a>

        {/* Mobile hamburger — 44px target */}
        <button
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen(o => !o)}
          className="flex lg:hidden"
          style={{
            background:'none', border:'none', cursor:'pointer',
            width:44, height:44, flexShrink:0,
            alignItems:'center', justifyContent:'center',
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
        className="flex lg:hidden"
        style={{
          position:'fixed', top:0, left:0, right:0, bottom:0,
          background:'rgba(10,10,10,0.98)', backdropFilter:'blur(20px)', WebkitBackdropFilter:'blur(20px)',
          flexDirection:'column', alignItems:'center', justifyContent:'center',
          gap:'clamp(20px, 4.5vh, 32px)',
          padding:'96px 24px 40px',
          // Short/landscape phones: let the menu scroll rather than clip
          overflowY:'auto',
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          transition:'opacity 0.3s ease',
          zIndex:205,
        }}
      >
        {links.map(l => (
          <a key={l.href} href={l.href} onClick={() => setOpen(false)}
            style={{ fontSize:16, letterSpacing:3, textTransform:'uppercase', color:'rgba(250,248,244,0.75)', textDecoration:'none', padding:'6px 4px' }}>
            {l.label}
          </a>
        ))}
        <a href="#contact" onClick={() => setOpen(false)} style={{
          display:'inline-block', marginTop:8,
          clipPath:'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)',
          background:'#F5A623', color:'#0A0A0A',
          fontSize:12, letterSpacing:3, textTransform:'uppercase', fontWeight:500,
          padding:'14px 30px', textDecoration:'none',
        }}>
          Book Now
        </a>
        {settings.phone1 && (
          <a href={telHref(settings.phone1)} onClick={() => setOpen(false)}
            style={{ fontSize:12, letterSpacing:2, color:'rgba(250,248,244,0.35)', textDecoration:'none' }}>
            {settings.phone1}
          </a>
        )}
      </div>
    </>
  )
}
