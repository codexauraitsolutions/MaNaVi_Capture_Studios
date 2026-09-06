'use client'
export default function StatsBar({ settings }: { settings: Record<string,string> }) {
  const stats = [
    { num: settings.stat_weddings || '500+', label: 'Weddings Captured'   },
    { num: settings.stat_years    || '12',   label: 'Years of Excellence' },
    { num: settings.stat_happy    || '98%',  label: 'Happy Couples'       },
    { num: settings.stat_awards   || '25+',  label: 'National Awards'     },
  ]

  // 4-up on desktop, 2x2 on phones. Dividers are drawn by the stylesheet
  // (::before on each item) so they disappear at the row breaks instead of
  // forcing a fixed-width flex row that overflows a narrow screen.
  return (
    <div className="stats-bar">
      {stats.map(s => (
        <div key={s.label} className="stat-item">
          <div className="font-bebas stat-num">{s.num}</div>
          <div className="stat-label">{s.label}</div>
        </div>
      ))}
    </div>
  )
}
