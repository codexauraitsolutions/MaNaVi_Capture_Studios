'use client'
// src/components/admin/AdminSidebar.tsx
// ✅ Shows real logo image (put your logo at /public/logo.png)
// ✅ Shows logged-in user email at the bottom
// ✅ Removed placeholder "IDIOTS" text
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
  const pathname   = usePathname()
  const router     = useRouter()
  const [email, setEmail] = useState('')

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email || '')
    })
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="w-64 bg-[#111111] border-r border-white/5 flex flex-col fixed h-screen z-50">

      {/* ── Logo ─────────────────────────────────────────── */}
      <div className="px-5 py-4 border-b border-white/5 flex items-center gap-3">
        {/* Logo image — place your file at /public/logo.png */}
        <div className="w-9 h-9 rounded-lg bg-[#1a1a1a] border border-white/10 flex items-center justify-center overflow-hidden flex-shrink-0">
          <Image
            src="/logo-new.svg"
            alt="MaNaVi Capture Studios"
            width={36}
            height={36}
            className="object-contain w-full h-full"
            onError={(e) => {
              // Fallback: show initials if logo.png doesn't exist yet
              const target = e.currentTarget as HTMLImageElement
              target.style.display = 'none'
              const parent = target.parentElement
              if (parent) parent.innerHTML = '<span style="color:#F5A623;font-size:13px;font-weight:700;letter-spacing:1px">MC</span>'
            }}
          />
        </div>
        <div>
          <div className="text-white font-semibold text-sm tracking-wide leading-tight">MaNaVi</div>
          <div className="text-white/30 text-[10px] tracking-[3px] uppercase">Admin Panel</div>
        </div>
      </div>

      {/* ── Nav ──────────────────────────────────────────── */}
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
              <span className="text-base w-5 text-center">{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* ── Bottom ───────────────────────────────────────── */}
      <div className="p-3 border-t border-white/5 flex flex-col gap-1">
        {/* Logged-in user email */}
        {email && (
          <div className="px-4 py-2 text-[11px] text-white/20 truncate" title={email}>
            {email}
          </div>
        )}

        <Link href="/" target="_blank"
          className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-[12px] text-white/25 hover:text-white/60 hover:bg-white/5 transition-all border border-transparent">
          <span>🌐</span> View Website ↗
        </Link>
        <button onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-[12px] text-white/25 hover:text-red-400 hover:bg-red-500/5 transition-all w-full text-left border border-transparent">
          <span>🚪</span> Sign Out
        </button>
      </div>
    </aside>
  )
}
