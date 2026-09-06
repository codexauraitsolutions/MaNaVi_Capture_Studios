'use client'
// src/components/admin/AdminSidebar.tsx
// Fixed rail on desktop; a slide-in drawer behind a top bar on phones and
// tablets, where a permanent 256px rail would leave almost nothing for content.
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

const NAV_ITEMS = [
  { href: '/admin/dashboard',    icon: '📊', label: 'Dashboard'    },
  { href: '/admin/images',       icon: '🖼️',  label: 'Images'       },
  { href: '/admin/testimonials', icon: '💬', label: 'Testimonials' },
  { href: '/admin/inquiries',    icon: '📩', label: 'Inquiries'    },
  { href: '/admin/schedule',     icon: '📅', label: 'Schedule'     },
  { href: '/admin/settings',     icon: '⚙️', label: 'Settings'     },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const router   = useRouter()
  const [email, setEmail] = useState('')
  const [open, setOpen]   = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email || '')
    })
  }, [])

  // Close the drawer whenever the route changes or the viewport grows
  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const fn = () => { if (mq.matches) setOpen(false) }
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])

  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [])

  const currentLabel = NAV_ITEMS.find(i => pathname.startsWith(i.href))?.label || 'Admin'

  return (
    <>
      {/* ── Mobile top bar ───────────────────────────────────────────── */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 h-14 bg-[#111111] border-b border-white/5 flex items-center gap-3 px-3">
        <button
          onClick={() => setOpen(o => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          className="w-10 h-10 flex flex-col items-center justify-center gap-[5px] rounded-lg hover:bg-white/5 flex-shrink-0"
        >
          <span className="block w-5 h-[2px] bg-white/70 transition-transform" style={{ transform: open ? 'translateY(7px) rotate(45deg)' : undefined }}/>
          <span className="block w-5 h-[2px] bg-white/70 transition-opacity" style={{ opacity: open ? 0 : 1 }}/>
          <span className="block w-5 h-[2px] bg-white/70 transition-transform" style={{ transform: open ? 'translateY(-7px) rotate(-45deg)' : undefined }}/>
        </button>
        <span className="text-white text-sm font-semibold truncate">{currentLabel}</span>
        <span className="ml-auto text-white/25 text-[10px] tracking-[3px] uppercase truncate hidden sm:inline">MaNaVi Admin</span>
      </header>

      {/* Scrim behind the open drawer */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden="true"
        className="lg:hidden fixed inset-0 z-40 bg-black/60 transition-opacity duration-200"
        style={{ opacity: open ? 1 : 0, pointerEvents: open ? 'auto' : 'none' }}
      />

      {/* ── Sidebar ──────────────────────────────────────────────────── */}
      <aside
        className="w-64 max-w-[82vw] bg-[#111111] border-r border-white/5 flex flex-col fixed top-0 left-0 h-full z-50 transition-transform duration-300 lg:translate-x-0"
        style={{ transform: open ? 'translateX(0)' : undefined }}
        data-open={open}
      >
        {/* Logo */}
        <div className="px-5 py-4 border-b border-white/5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#1a1a1a] border border-white/10 flex items-center justify-center overflow-hidden flex-shrink-0">
            <Image
              src="/logo-new.svg"
              alt="MaNaVi Capture Studios"
              width={36}
              height={36}
              className="object-contain w-full h-full"
              onError={(e) => {
                const target = e.currentTarget as HTMLImageElement
                target.style.display = 'none'
                const parent = target.parentElement
                if (parent) parent.innerHTML = '<span style="color:#F5A623;font-size:13px;font-weight:700;letter-spacing:1px">MC</span>'
              }}
            />
          </div>
          <div className="min-w-0">
            <div className="text-white font-semibold text-sm tracking-wide leading-tight">MaNaVi</div>
            <div className="text-white/30 text-[10px] tracking-[3px] uppercase">Admin Panel</div>
          </div>
          <button
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="lg:hidden ml-auto w-8 h-8 rounded-lg text-white/35 hover:text-white hover:bg-white/5 flex-shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 flex flex-col gap-1 overflow-y-auto">
          {NAV_ITEMS.map(item => {
            const active = pathname.startsWith(item.href)
            return (
              <Link key={item.href} href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-[13px] transition-all duration-150 ${
                  active
                    ? 'bg-[#F5A623]/10 text-[#F5A623] border border-[#F5A623]/20'
                    : 'text-white/45 hover:text-white hover:bg-white/5 border border-transparent'
                }`}>
                <span className="text-base w-5 text-center flex-shrink-0">{item.icon}</span>
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Bottom */}
        <div className="p-3 border-t border-white/5 flex flex-col gap-1">
          {email && (
            <div className="px-4 py-2 text-[11px] text-white/20 truncate" title={email}>
              {email}
            </div>
          )}
          <Link href="/" target="_blank"
            className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-[12px] text-white/25 hover:text-white/60 hover:bg-white/5 transition-all border border-transparent">
            <span>🌐</span> View Website ↗
          </Link>
          <button
            onClick={async () => { await supabase.auth.signOut(); router.push('/login') }}
            className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-[12px] text-white/25 hover:text-red-400 hover:bg-red-500/5 transition-all w-full text-left border border-transparent">
            <span>🚪</span> Sign Out
          </button>
        </div>
      </aside>
    </>
  )
}
