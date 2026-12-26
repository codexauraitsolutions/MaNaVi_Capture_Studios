'use client'
import { LANDING_PAGES } from '@/lib/seo'

export default function FooterSection({ settings }: { settings: Record<string,string> }) {
  const socials = [
    { href: settings.instagram_url, label:'Instagram' },
    { href: settings.facebook_url,  label:'Facebook'  },
    { href: settings.youtube_url,   label:'YouTube'   },
  ].filter(s => s.href && s.href !== '#' && s.href.startsWith('http'))

  return (
    <footer
      className="px-page"
      style={{
        borderTop:'1px solid rgba(255,255,255,0.07)',
        paddingTop:'clamp(44px,7vw,64px)',
        // Clear the iOS home indicator
        paddingBottom:'calc(clamp(32px,5vw,40px) + env(safe-area-inset-bottom))',
      }}
    >
      <div style={{ display:'flex', flexWrap:'wrap', justifyContent:'space-between', alignItems:'flex-start', gap:32, marginBottom:'clamp(32px,6vw,48px)' }}>
        <div style={{ minWidth:0 }}>
          <div className="font-cormorant" style={{ fontSize:'clamp(18px,5vw,22px)', letterSpacing:'clamp(3px,1.4vw,6px)', color:'#D49F60', marginBottom:6, overflowWrap:'anywhere' }}>
            {settings.site_title || 'MaNaVi Capture Studios'}
          </div>
          <div className="font-jost" style={{ fontSize:10, letterSpacing:3, color:'rgba(250,248,244,0.3)', marginTop:6 }}>
            Wedding Photographers · Hyderabad · Vijayawada
          </div>
          <nav aria-label="Cities and guides" style={{ display:'flex', flexWrap:'wrap', gap:'8px 20px', marginTop:18 }}>
            {LANDING_PAGES.map(p => (
              <a key={p.slug} href={`/${p.slug}`} className="social-link font-jost" style={{ fontSize:12, color:'rgba(250,248,244,0.55)', textDecoration:'none' }}>{p.heading.join(' ')}</a>
            ))}
          </nav>
        </div>

        {socials.length > 0 && (
          <div style={{ display:'flex', flexWrap:'wrap', gap:12 }}>
            {socials.map(s => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="social-link"
                style={{ fontSize:9, letterSpacing:3, textTransform:'uppercase', color:'rgba(250,248,244,0.3)', textDecoration:'none', border:'1px solid rgba(255,255,255,0.08)', padding:'10px 16px', whiteSpace:'nowrap' }}>
                {s.label}
              </a>
            ))}
          </div>
        )}
      </div>

      <div style={{ display:'flex', flexWrap:'wrap', justifyContent:'space-between', alignItems:'center', gap:12, paddingTop:24, borderTop:'1px solid rgba(255,255,255,0.05)', fontSize:10, letterSpacing:2, color:'rgba(250,248,244,0.2)' }}>
        <span>© {new Date().getFullYear()} {settings.site_title || 'MaNaVi Capture Studios'}. All rights reserved.</span>
        <span style={{ overflowWrap:'anywhere' }}>{settings.address}</span>
      </div>
    </footer>
  )
}
