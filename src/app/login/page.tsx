'use client'
import { useState } from 'react'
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
    <div style={{ minHeight:'100svh', background:'#0A0A0A', display:'flex', alignItems:'center', justifyContent:'center', padding:'24px 16px', fontFamily:'system-ui,sans-serif', cursor:'default', position:'relative', overflow:'hidden' }}>
      <div aria-hidden="true" style={{ position:'absolute', top:-200, left:-200, width:600, height:600, maxWidth:'none', background:'radial-gradient(circle, rgba(26,95,168,0.15) 0%, transparent 70%)', pointerEvents:'none' }}/>
      <div aria-hidden="true" style={{ position:'absolute', bottom:-200, right:-200, width:600, height:600, maxWidth:'none', background:'radial-gradient(circle, rgba(245,166,35,0.08) 0%, transparent 70%)', pointerEvents:'none' }}/>

      <div style={{ width:'100%', maxWidth:440, background:'#111', border:'1px solid rgba(255,255,255,0.08)', borderRadius:16, padding:'clamp(28px, 7vw, 48px) clamp(20px, 6vw, 40px)', position:'relative', zIndex:1 }}>

        {/* Logo */}
        {/* <div style={{ textAlign:'center', marginBottom:36 }}>
          <svg viewBox="0 0 60 60" width="54" height="54" style={{ display:'block', margin:'0 auto 14px' }}>
            <polygon points="30,4 58,56 2,56" fill="#F5A623" opacity="0.9"/>
            <circle cx="30" cy="36" r="14" fill="#0A0A0A" stroke="#1A5FA8" strokeWidth="1.5"/>
            {[0,60,120,180,240,300].map((r,i) => (
              <path key={r} d="M0,-9 L3.5,-3.5 L-3.5,-3.5 Z"
                fill={i%2===0?'#1A5FA8':'#F5A623'} opacity="0.8"
                transform={`translate(30,36) rotate(${r})`}/>
            ))}
            <circle cx="30" cy="36" r="4.5" fill="#0A0A0A"/>
            <circle cx="30" cy="36" r="2" fill="#F5A623" opacity="0.7"/>
          </svg>
          <div style={{ color:'#F5A623', fontWeight:700, letterSpacing:5, fontSize:17, textTransform:'' }}>Ma Na Vi</div>
          <div style={{ color:'rgba(255,255,255,0.25)', fontSize:10, letterSpacing:5, textTransform:'uppercase', marginTop:3 }}>Photography · Admin</div>
          <div style={{ width:36, height:1, background:'rgba(245,166,35,0.25)', margin:'14px auto 0' }}/>
        </div> */}


<div style={{ textAlign:'center', marginBottom:36 }}>
  {/* 
    🔁 REPLACED: your custom logo instead of the inline SVG.
    Make sure the file is placed inside the 'public' folder.
  */}
  <img 
    src="/logo-new.svg" 
    alt="MaNaVi Capture Studios Logo"
    width="54"
    height="54"
    style={{
      display: 'block',
      margin: '0 auto 14px',
      borderRadius: '8px'   // optional, remove if not needed
    }}
  />
  <div style={{ color:'#F5A623', fontWeight:700, letterSpacing:5, fontSize:17, textTransform:'' }}>MaNaVi</div>
  <div style={{ color:'rgba(255,255,255,0.25)', fontSize:10, letterSpacing:5, textTransform:'uppercase', marginTop:3 }}>Photography · Admin</div>
  <div style={{ width:36, height:1, background:'rgba(245,166,35,0.25)', margin:'14px auto 0' }}/>
</div>


        <h1 style={{ color:'#FAF8F4', fontSize:20, fontWeight:500, textAlign:'center', marginBottom:6, fontFamily:'Georgia,serif' }}>Admin Login</h1>
        <p style={{ color:'rgba(255,255,255,0.3)', fontSize:13, textAlign:'center', marginBottom:32 }}>Sign in to manage your website</p>

        <form onSubmit={handleLogin}>
          <div style={{ marginBottom:16 }}>
            <label style={{ display:'block', color:'rgba(255,255,255,0.4)', fontSize:11, letterSpacing:2, textTransform:'uppercase', marginBottom:8 }}>Email</label>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="your@email.com"
              style={{ width:'100%', boxSizing:'border-box', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.12)', borderRadius:8, padding:'13px 16px', color:'#FAF8F4', fontSize:16, outline:'none', cursor:'text' }}
              onFocus={e=>e.target.style.borderColor='#F5A623'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.12)'}/>
          </div>

          <div style={{ marginBottom:24 }}>
            <label style={{ display:'block', color:'rgba(255,255,255,0.4)', fontSize:11, letterSpacing:2, textTransform:'uppercase', marginBottom:8 }}>Password</label>
            <div style={{ position:'relative' }}>
              <input type={showPass?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} required placeholder="••••••••"
                style={{ width:'100%', boxSizing:'border-box', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.12)', borderRadius:8, padding:'13px 44px 13px 16px', color:'#FAF8F4', fontSize:16, outline:'none', cursor:'text' }}
                onFocus={e=>e.target.style.borderColor='#F5A623'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.12)'}/>
              <button type="button" onClick={()=>setShowPass(s=>!s)}
                style={{ position:'absolute', right:14, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'rgba(255,255,255,0.4)', fontSize:16, padding:0 }}>
                {showPass?'🙈':'👁️'}
              </button>
            </div>
          </div>

          {error && (
            <div style={{ background:'rgba(231,76,60,0.1)', border:'1px solid rgba(231,76,60,0.3)', borderRadius:8, padding:'12px 16px', marginBottom:16, color:'#ff6b6b', fontSize:13 }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading}
            style={{ width:'100%', padding:'14px', background:loading?'rgba(245,166,35,0.4)':'#F5A623', border:'none', borderRadius:8, color:'#0A0A0A', fontWeight:700, fontSize:13, letterSpacing:2, textTransform:'uppercase', cursor:loading?'wait':'pointer', transition:'background 0.2s' }}>
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>

        <div style={{ marginTop:20, padding:'14px 16px', background:'rgba(26,95,168,0.06)', border:'1px solid rgba(26,95,168,0.15)', borderRadius:8, fontSize:12, color:'rgba(255,255,255,0.3)', lineHeight:1.9 }}>
          <span style={{ color:'rgba(245,166,35,0.5)', fontSize:10, letterSpacing:2, textTransform:'uppercase' }}>Need an account?</span><br/>
          supabase.com → Authentication → Users → <strong style={{ color:'rgba(255,255,255,0.45)' }}>Add user</strong>
        </div>
      </div>
    </div>
  )
}
