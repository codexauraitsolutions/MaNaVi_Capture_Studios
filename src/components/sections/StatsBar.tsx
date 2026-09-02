'use client'
export default function StatsBar({ settings }: { settings: Record<string,string> }) {
  const stats = [
    { num: settings.stat_weddings || '500+', label: 'Weddings Captured'   },
    { num: settings.stat_years    || '12',   label: 'Years of Excellence' },
    { num: settings.stat_happy    || '98%',  label: 'Happy Couples'       },
    { num: settings.stat_awards   || '25+',  label: 'National Awards'     },
  ]

  return (
    <div style={{ background:'#1A5FA8', display:'flex', flexWrap:'wrap', justifyContent:'space-around', alignItems:'center', padding:'28px 80px' }}>
      {/* ✅ Fixed: no Fragment wrapper, key on the div directly */}
      {stats.map((s, i) => (
        <div key={s.label} style={{ display:'flex', alignItems:'center', gap:i < stats.length-1 ? 0 : 0 }}>
          <div style={{ textAlign:'center', padding:'8px 32px' }}>
            <div className="font-bebas" style={{ fontSize:52, color:'#F5A623', letterSpacing:4, lineHeight:1 }}>{s.num}</div>
            <div style={{ fontSize:10, letterSpacing:4, textTransform:'uppercase', color:'rgba(255,255,255,0.55)', marginTop:6 }}>{s.label}</div>
          </div>
          {i < stats.length - 1 && (
            <div style={{ width:1, height:56, background:'rgba(255,255,255,0.18)' }}/>
          )}
        </div>
      ))}
    </div>
  )
}
