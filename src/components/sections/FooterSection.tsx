'use client'
export default function FooterSection({ settings }: { settings: Record<string,string> }) {
  const socials = [
    { href: settings.instagram_url, label:'Instagram' },
    { href: settings.facebook_url,  label:'Facebook'  },
    { href: settings.youtube_url,   label:'YouTube'   },
  ].filter(s => s.href && s.href !== '#' && s.href.startsWith('http'))

  return (
    <footer style={{ borderTop:'1px solid rgba(255,255,255,0.07)', padding:'64px 80px 40px' }}>
      <div style={{ display:'flex', flexWrap:'wrap', justifyContent:'space-between', alignItems:'flex-start', gap:32, marginBottom:48 }}>
        <div>
          <div className="font-Inria Serif text-#D49F60" style={{ fontSize:22, letterSpacing:6, marginBottom:6 }}>
            {settings.site_title || 'MaNaVi Capture Studios'}
          </div>
      <div className="font-jost" style={{ fontSize:10, letterSpacing:3, color:'rgba(250,248,244,0.3)', marginTop:6 }}>
  Wedding Photographers · Hyderabad · Telangana
</div>
        </div>
        <div style={{ display:'flex', gap:12 }}>
          {socials.map(s => (
            <a key={s.label} href={s.href} target="_blank" rel="noreferrer"
              style={{ fontSize:9, letterSpacing:3, textTransform:'uppercase', color:'rgba(250,248,244,0.3)', textDecoration:'none', border:'1px solid rgba(255,255,255,0.08)', padding:'10px 16px', transition:'all 0.2s' }}
              onMouseEnter={e=>{ (e.currentTarget as HTMLAnchorElement).style.color='#F5A623'; (e.currentTarget as HTMLAnchorElement).style.borderColor='rgba(245,166,35,0.3)' }}
              onMouseLeave={e=>{ (e.currentTarget as HTMLAnchorElement).style.color='rgba(250,248,244,0.3)'; (e.currentTarget as HTMLAnchorElement).style.borderColor='rgba(255,255,255,0.08)' }}>
              {s.label}
            </a>
          ))}
        </div>
      </div>
      <div style={{ display:'flex', flexWrap:'wrap', justifyContent:'space-between', alignItems:'center', gap:12, paddingTop:24, borderTop:'1px solid rgba(255,255,255,0.05)', fontSize:10, letterSpacing:2, color:'rgba(250,248,244,0.2)' }}>
        <span>© {new Date().getFullYear()} {settings.site_title || 'MaNaVi Capture Studios'}. All rights reserved.</span>
        <span>{settings.address}</span>
      </div>
    </footer>
  )
}
