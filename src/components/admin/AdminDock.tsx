'use client'
// The admin menu: icons only, at the bottom middle of the screen.
// The name of each page appears above its icon on hover or keyboard focus.
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, Images, MessageSquareQuote, Mail, CalendarDays, Wallet, Settings, Globe, LogOut,
} from 'lucide-react'
import { supabase } from '@/lib/supabase'

const NAV_ITEMS = [
  { href: '/admin/dashboard',    Icon: LayoutDashboard,    label: 'Dashboard'      },
  { href: '/admin/images',       Icon: Images,             label: 'Images & Clips' },
  { href: '/admin/testimonials', Icon: MessageSquareQuote, label: 'Testimonials'   },
  { href: '/admin/inquiries',    Icon: Mail,               label: 'Inquiries'      },
  { href: '/admin/schedule',     Icon: CalendarDays,       label: 'Schedule'       },
  { href: '/admin/accounts',     Icon: Wallet,             label: 'Accounts'       },
  { href: '/admin/settings',     Icon: Settings,           label: 'Settings'       },
]

export default function AdminDock() {
  const pathname = usePathname()
  const router   = useRouter()

  // Sign Out sits next to other icons, so a slip of the finger must not log out
  const signOut = async () => {
    if (!window.confirm('Sign out of the admin panel?')) return
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <nav className="admin-dock" aria-label="Admin menu">
      {NAV_ITEMS.map(({ href, Icon, label }) => (
        <Link key={href} href={href} className="admin-dock-item" aria-label={label}
          aria-current={pathname.startsWith(href) ? 'page' : undefined}>
          <Icon aria-hidden="true" />
          <span className="admin-dock-name" aria-hidden="true">{label}</span>
        </Link>
      ))}
      <span className="admin-dock-line" aria-hidden="true" />
      <Link href="/" target="_blank" className="admin-dock-item" aria-label="View Website (opens in a new tab)">
        <Globe aria-hidden="true" />
        <span className="admin-dock-name" aria-hidden="true">View Website</span>
      </Link>
      <button type="button" onClick={signOut} className="admin-dock-item" aria-label="Sign Out">
        <LogOut aria-hidden="true" />
        <span className="admin-dock-name" aria-hidden="true">Sign Out</span>
      </button>
    </nav>
  )
}
