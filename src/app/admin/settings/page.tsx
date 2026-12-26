'use client'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'

async function authHeaders() {
  const { data: { session } } = await supabase.auth.getSession()
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${session?.access_token ?? ''}`,
  }
}

const GROUPS = [
  { key:'hero',     label:'Hero Section'   },
  { key:'about',    label:'About Section'  },
  { key:'stats',    label:'Stats Bar'      },
  { key:'business', label:'Business Info'  },
  { key:'social',   label:'Social Links'   },
  { key:'seo',      label:'SEO / Meta'     },
]

interface Setting { key:string; value:string; label:string; type:string; group_name:string }

export default function SettingsPage() {
  const [settings, setSettings] = useState<Setting[]>([])
  const [values, setValues]     = useState<Record<string,string>>({})
  const [activeGroup, setActiveGroup] = useState('hero')
  const [saving, setSaving]     = useState(false)
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    fetch('/api/settings')
      .then(r => r.json())
      .then(d => {
        // We need full setting objects — fetch from supabase admin directly
        // For now use the flat settings and reconstruct
        setValues(d.settings || {})
        setLoading(false)
      })
  }, [])

  const save = async () => {
    setSaving(true)
    const res = await fetch('/api/settings', {
      method:'PUT', headers: await authHeaders(),
      body: JSON.stringify(values),
    })
    const d = await res.json()
    if (d.success) toast.success('Settings saved!')
    else toast.error(d.message)
    setSaving(false)
  }

  // Group keys manually since we only have flat values
  const groupKeys: Record<string, { keys: string[], labels: Record<string,string>, types: Record<string,string> }> = {
    hero:     { keys:['hero_title_line1','hero_title_line2','hero_title_line3','hero_description'], labels:{'hero_title_line1':'Title Line 1','hero_title_line2':'Title Line 2','hero_title_line3':'Title Line 3','hero_description':'Description'}, types:{'hero_description':'textarea'} },
    about:    { keys:['about_title','about_text1','about_text2'], labels:{'about_title':'Title','about_text1':'Paragraph 1','about_text2':'Paragraph 2'}, types:{'about_text1':'textarea','about_text2':'textarea'} },
    stats:    { keys:['stat_weddings','stat_years','stat_happy','stat_awards'], labels:{'stat_weddings':'Weddings Count','stat_years':'Years','stat_happy':'Happy Couples','stat_awards':'Awards'}, types:{} },
    business: { keys:['site_title','tagline','phone1','phone2','email','address','city'], labels:{'site_title':'Studio Name','tagline':'Tagline','phone1':'Phone 1','phone2':'Phone 2','email':'Email','address':'Address','city':'City'}, types:{'email':'email'} },
    social:   { keys:['instagram_url','facebook_url','youtube_url'], labels:{'instagram_url':'Instagram URL','facebook_url':'Facebook URL','youtube_url':'YouTube URL'}, types:{'instagram_url':'url','facebook_url':'url','youtube_url':'url'} },
    seo:      { keys:['meta_title','meta_description'], labels:{'meta_title':'Meta Title','meta_description':'Meta Description'}, types:{'meta_description':'textarea'} },
  }

  const group = groupKeys[activeGroup]
  const inputClass = "w-full bg-[var(--a-surface)] border border-[var(--a-border)] rounded px-4 py-3 text-[15px] text-[var(--a-text-2)]  focus:outline-none focus:border-[var(--a-gold)] transition-colors"

  if (loading) return <div className="p-8 text-[var(--a-muted)]">Loading settings...</div>

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="admin-hero">
        <div>
          <h1 className="text-[28px] font-semibold text-[var(--a-text)]">Settings</h1>
          <p className="text-[var(--a-muted)] text-[15px] mt-1">Edit website content and configuration</p>
        </div>
        <button onClick={save} disabled={saving}
          className="bg-[var(--a-primary)] text-[var(--a-on-primary)] text-[14px] font-medium tracking-[0.5px] uppercase px-8 py-3 rounded hover:bg-[var(--a-primary-dark)] transition-colors disabled:opacity-50">
          {saving ? 'Saving...' : 'Save All Changes'}
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
        {/* Group tabs */}
        <div className="lg:w-44 flex flex-wrap lg:flex-col gap-1 shrink-0">
          {GROUPS.map(g => (
            <button key={g.key} onClick={() => setActiveGroup(g.key)}
              className={`text-left px-4 py-3 rounded text-[15px] transition-all ${activeGroup===g.key ? 'bg-[var(--a-tint)] text-[var(--a-text)] font-semibold border border-transparent shadow-[inset_3px_0_0_var(--a-gold)]' : 'text-[var(--a-muted)] hover:text-[var(--a-text-2)] hover:bg-[var(--a-soft)]'}`}>
              {g.label}
            </button>
          ))}
        </div>

        {/* Settings fields */}
        <div className="flex-1 bg-[var(--a-surface)] border border-[var(--a-border)] rounded-xl p-6">
          <h2 className="text-[15px] font-medium text-[var(--a-text-2)] uppercase tracking-[0.5px] mb-6">{GROUPS.find(g=>g.key===activeGroup)?.label}</h2>
          <div className="flex flex-col gap-5">
            {group.keys.map(key => (
              <div key={key}>
                <label className="block text-[14px] tracking-[0.5px] uppercase text-[var(--a-muted)] mb-2">{group.labels[key] || key}</label>
                {group.types[key] === 'textarea'
                  ? <textarea className={inputClass + ' resize-none'} rows={4} value={values[key] || ''} onChange={e => setValues(v=>({...v,[key]:e.target.value}))}/>
                  : <input className={inputClass} type={group.types[key] || 'text'} value={values[key] || ''} onChange={e => setValues(v=>({...v,[key]:e.target.value}))}/>
                }
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
