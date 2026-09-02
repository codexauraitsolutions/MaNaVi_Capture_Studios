'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const router  = useRouter()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // Check session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.replace('/login')
      } else {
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

  if (!ready) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#0D0D0D',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: 16,
        cursor: 'default',
      }}>
        {/* Spinner */}
        <svg viewBox="0 0 60 60" width="48" height="48" style={{ animation: 'spin 1.5s linear infinite' }}>
          <polygon points="30,4 58,56 2,56" fill="#F5A623" opacity="0.9"/>
          <circle cx="30" cy="36" r="14" fill="#0D0D0D" stroke="#1A5FA8" strokeWidth="1.5"/>
          <circle cx="30" cy="36" r="4" fill="#F5A623" opacity="0.6"/>
        </svg>
        <div style={{ color: 'rgba(255,255,255,0.25)', fontSize: 11, letterSpacing: 3, textTransform: 'uppercase' }}>
          Checking auth...
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  return <>{children}</>
}
