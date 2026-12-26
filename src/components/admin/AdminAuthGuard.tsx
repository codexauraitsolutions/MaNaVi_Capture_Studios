'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@supabase/supabase-js'
import SplashScreen from '@/components/ui/SplashScreen'
import { BG, LOGO_SRC } from '@/components/ui/splashEngine'

const SEEN_KEY = 'manavi-admin-opening'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const router  = useRouter()
  const [ready, setReady] = useState(false)
  const [opening, setOpening] = useState<'wait' | 'play' | 'done'>('wait')

  useEffect(() => {
    setOpening(sessionStorage.getItem(SEEN_KEY) ? 'done' : 'play')

    // Check session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.replace('/login')
      } else {
        sessionStorage.setItem(SEEN_KEY, '1')
        setReady(true)
      }
    })

    // Also listen for auth changes (logout, token expiry)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session) {
        router.replace('/login')
      }
    })

    return () => subscription.unsubscribe()
  }, [router])

  // The website's own logo opening. It plays once per visit; click to skip.
  // It covers the page, so the admin loads underneath while it plays.
  const splash = opening === 'play' && (
    <div onClick={() => setOpening('done')} title="Click to skip"><SplashScreen /></div>
  )

  if (!ready) {
    return (
      <div className="admin-page" style={{ minHeight: '100vh', background: BG, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {opening === 'done' && (
          <img src={LOGO_SRC} alt="MaNaVi Capture Studios" style={{ width: 'min(72vw, 420px)', height: 'auto' }} />
        )}
        {splash}
      </div>
    )
  }

  return <>{splash}{children}</>
}
