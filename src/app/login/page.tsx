'use client'
import { useState } from 'react'
import '../admin/admin.css'
import { useRouter } from 'next/navigation'
import { createClient } from '@supabase/supabase-js'

export default function LoginPage() {
  const router = useRouter()
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)
  const [showPass, setShowPass] = useState(false)

  // ✅ No useEffect auto-redirect — user must explicitly log in every time they visit /login

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const url  = process.env.NEXT_PUBLIC_SUPABASE_URL  || ''
    const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

    if (!url || !anon) {
      setError('Supabase env vars missing. Check your .env.local file.')
      setLoading(false)
      return
    }

    const sb = createClient(url, anon)

    // Sign out any existing session first to ensure clean login
    await sb.auth.signOut()

    const { data, error: authError } = await sb.auth.signInWithPassword({ email, password })

    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }

    if (data.session) {
      router.push('/admin/dashboard')
    } else {
      setError('Login failed — no session returned.')
      setLoading(false)
    }
  }

  return (
    <div className="admin-page" style={{ minHeight:'100svh', background:'var(--a-brand)', display:'flex', alignItems:'center', justifyContent:'center', padding:'24px 16px', fontFamily:'system-ui,sans-serif', cursor:'default', position:'relative', overflow:'hidden' }}>
      <div aria-hidden="true" style={{ position:'absolute', top:-200, left:-200, width:600, height:600, maxWidth:'none', background:'radial-gradient(circle, rgba(222,175,109,0.28) 0%, transparent 70%)', pointerEvents:'none' }}/>
      <div aria-hidden="true" style={{ position:'absolute', bottom:-200, right:-200, width:600, height:600, maxWidth:'none', background:'radial-gradient(circle, rgba(222,175,109,0.22) 0%, transparent 70%)', pointerEvents:'none' }}/>

      <div style={{ width:'100%', maxWidth:440, background:'var(--a-surface)', borderTop:'5px solid var(--a-gold)', borderRadius:16, boxShadow:'var(--a-shadow)', padding:'clamp(28px, 7vw, 48px) clamp(20px, 6vw, 40px)', position:'relative', zIndex:1 }}>

        {/* Logo */}
        <img src="/admin-logo.png" alt="MaNaVi Capture Studios" width={640} height={161} style={{ display:'block', width:220, height:'auto', margin:'0 auto 28px' }}/>

        <h1 style={{ color:'var(--a-text)', fontSize:22, fontWeight:500, textAlign:'center', marginBottom:6, fontFamily:'Georgia,serif' }}>Admin Login</h1>
        <p style={{ color:'var(--a-muted)', fontSize:15, textAlign:'center', marginBottom:32 }}>Sign in to manage your website</p>

        <form onSubmit={handleLogin}>
          <div style={{ marginBottom:16 }}>
            <label style={{ display:'block', color:'var(--a-muted)', fontSize:14, letterSpacing:0.5, textTransform:'uppercase', marginBottom:8 }}>Email</label>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="your@email.com"
              style={{ width:'100%', boxSizing:'border-box', background:'var(--a-soft)', border:'1px solid var(--a-border)', borderRadius:8, padding:'13px 16px', color:'var(--a-text)', fontSize:18, outline:'none', cursor:'text' }}
              onFocus={e=>e.target.style.borderColor='var(--a-gold)'} onBlur={e=>e.target.style.borderColor='var(--a-border)'}/>
          </div>

          <div style={{ marginBottom:24 }}>
            <label style={{ display:'block', color:'var(--a-muted)', fontSize:14, letterSpacing:0.5, textTransform:'uppercase', marginBottom:8 }}>Password</label>
            <div style={{ position:'relative' }}>
              <input type={showPass?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} required placeholder="••••••••"
                style={{ width:'100%', boxSizing:'border-box', background:'var(--a-soft)', border:'1px solid var(--a-border)', borderRadius:8, padding:'13px 44px 13px 16px', color:'var(--a-text)', fontSize:18, outline:'none', cursor:'text' }}
                onFocus={e=>e.target.style.borderColor='var(--a-gold)'} onBlur={e=>e.target.style.borderColor='var(--a-border)'}/>
              <button type="button" onClick={()=>setShowPass(s=>!s)}
                style={{ position:'absolute', right:14, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'var(--a-muted)', fontSize:18, padding:0 }}>
                {showPass?'🙈':'👁️'}
              </button>
            </div>
          </div>

          {error && (
            <div style={{ background:'var(--a-red-soft)', border:'1px solid var(--a-red)', borderRadius:8, padding:'12px 16px', marginBottom:16, color:'var(--a-red)', fontSize:15 }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading}
            style={{ width:'100%', padding:'14px', background:'var(--a-primary)', opacity:loading?0.6:1, border:'none', borderRadius:8, color:'var(--a-on-primary)', fontWeight:700, fontSize:15, letterSpacing:0.5, textTransform:'uppercase', cursor:loading?'wait':'pointer', transition:'background 0.2s' }}>
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>

        <div style={{ marginTop:20, padding:'14px 16px', background:'var(--a-soft)', border:'1px solid var(--a-border)', borderRadius:8, fontSize:14, color:'var(--a-muted)', lineHeight:1.9 }}>
          <span style={{ color:'var(--a-gold-text)', fontSize:13, letterSpacing:0.5, textTransform:'uppercase' }}>Need an account?</span><br/>
          supabase.com → Authentication → Users → <strong style={{ color:'var(--a-muted)' }}>Add user</strong>
        </div>
      </div>
    </div>
  )
}
