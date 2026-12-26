// City and pre-wedding pages. Their text lives in src/lib/seo.ts
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Toaster } from 'react-hot-toast'
import { getImagesBySection, getSiteSettings } from '@/lib/supabase'
import { LANDING_PAGES, NAME, SITE, businessData, landingData, shareImages } from '@/lib/seo'
import { serviceOf } from '@/lib/services'
import { isVideo } from '@/lib/media'
import type { SiteImage } from '@/types'
import CursorEffect from '@/components/ui/CursorEffect'
import JsonLd from '@/components/ui/JsonLd'
import NavBar from '@/components/sections/NavBar'
import ContactSection from '@/components/sections/ContactSection'
import FooterSection from '@/components/sections/FooterSection'

export const revalidate = 60
export const dynamicParams = false
export const generateStaticParams = () => LANDING_PAGES.map(p => ({ slug: p.slug }))

type Props = { params: Promise<{ slug: string }> }

const getPhotos = async (): Promise<SiteImage[]> =>
  (await Promise.all([getImagesBySection('portfolio', 120), getImagesBySection('about_main', 1), getImagesBySection('hero', 3)]))
    .flat().filter((i: SiteImage) => !isVideo(i.format))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = LANDING_PAGES.find(x => x.slug === slug)
  if (!p) return {}
  const url = `${SITE}/${p.slug}`, images = shareImages(await getPhotos())
  return {
    title: p.title, description: p.description, alternates: { canonical: url },
    openGraph: { title: p.title, description: p.description, url, siteName: NAME, locale: 'en_IN', type: 'website', images },
    twitter: { card: 'summary_large_image', title: p.title, description: p.description, images: images.map(i => i.url) },
  }
}

const body: React.CSSProperties = { fontSize: 'clamp(14px,3.6vw,16px)', fontWeight: 300, lineHeight: 1.95, color: 'rgba(250,248,244,0.68)' }
const h2: React.CSSProperties = { fontSize: 'clamp(28px,6.5vw,44px)', lineHeight: 1.15 }

export default async function LandingPage({ params }: Props) {
  const { slug } = await params
  const p = LANDING_PAGES.find(x => x.slug === slug)
  if (!p) notFound()
  const [settings, photos] = await Promise.all([getSiteSettings(), getPhotos()])
  const local = photos.filter(i => i.section === 'portfolio' && (p.city ? i.location?.toLowerCase().includes(p.city.toLowerCase()) : serviceOf(i) === 'pre-wedding')).slice(0, 6)
  const bg = (local[0] ?? photos[0])?.original_url
  const links = [{ href: '/', label: 'Home' }, ...LANDING_PAGES.map(x => ({ href: `/${x.slug}`, label: x.menu })), { href: '#contact', label: 'Contact' }]

  return (
    <>
      <Toaster position="top-center" toastOptions={{ duration: 6000, style: { background: '#1C1C1C', color: '#FAF8F4', border: '1px solid rgba(255,255,255,0.1)', fontSize: 13 } }} />
      <JsonLd data={businessData(settings, shareImages(photos)[0]?.url)} />
      <JsonLd data={landingData(p)} />
      <CursorEffect />
      <NavBar settings={settings} links={links} home="/" />
      <main>
        <header className="px-page relative overflow-hidden" style={{ paddingTop: 'clamp(130px,20vw,210px)', paddingBottom: 'clamp(56px,9vw,104px)' }}>
          {bg && <div className="absolute inset-0" style={{ backgroundImage: `url(${bg})`, backgroundSize: 'cover', backgroundPosition: 'center 30%', filter: 'brightness(0.22) saturate(0.5)' }} />}
          <div className="relative" style={{ maxWidth: 820 }}>
            <h1 className="font-cormorant font-light text-cream" style={{ fontSize: 'clamp(38px,9vw,72px)', lineHeight: 1.05 }}>
              {p.heading[0]} <em className="block italic text-gold">{p.heading[1]}</em>
            </h1>
            {p.intro.map(t => <p key={t} className="font-jost" style={{ ...body, marginTop: 24, maxWidth: 680 }}>{t}</p>)}
            <a href="#contact" className="btn-diamond btn-gold bg-gold text-dark font-jost font-medium" style={{ display: 'inline-block', marginTop: 36, fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', padding: '17px clamp(26px,8vw,40px)', textDecoration: 'none' }}>Check Your Date</a>
          </div>
        </header>

        <div className="px-page" style={{ paddingTop: 'clamp(24px,5vw,56px)' }}>
          {p.sections.map(s => (
            <section key={s.title} style={{ padding: 'clamp(28px,5vw,48px) 0', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
              <h2 className="font-cormorant font-light text-cream" style={h2}>{s.title}</h2>
              <p className="font-jost" style={{ ...body, marginTop: 14, maxWidth: 720 }}>{s.text}</p>
              {s.items && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(250px, 100%), 1fr))', gap: 'clamp(20px,3vw,36px)', marginTop: 32 }}>
                  {s.items.map(i => (
                    <div key={i.name}>
                      <h3 className="font-cormorant text-gold" style={{ fontSize: 'clamp(20px,5vw,23px)', fontWeight: 400 }}>{i.name}</h3>
                      <p className="font-jost" style={{ ...body, fontSize: 14, marginTop: 8 }}>{i.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))}

          {local.length > 0 && (
            <section style={{ padding: 'clamp(28px,5vw,48px) 0', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
              <h2 className="font-cormorant font-light text-cream" style={h2}>{p.city ? `Our work in ${p.city}` : 'Our pre-wedding work'}</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(240px, 100%), 1fr))', gap: 16, marginTop: 28 }}>
                {local.map(i => (
                  <img key={i.id} src={i.thumbnail_url || i.original_url} loading="lazy"
                    alt={[i.couple_name, 'photographed by MaNaVi Capture Studios', i.location && `in ${i.location}`].filter(Boolean).join(' ')}
                    style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', borderRadius: 2 }} />
                ))}
              </div>
            </section>
          )}

          <section style={{ padding: 'clamp(28px,5vw,48px) 0', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
            <h2 className="font-cormorant font-light text-cream" style={h2}>Questions couples ask</h2>
            {p.faqs.map(f => (
              <div key={f.q} style={{ marginTop: 26, maxWidth: 720 }}>
                <h3 className="font-jost text-cream" style={{ fontSize: 16, fontWeight: 500, lineHeight: 1.5 }}>{f.q}</h3>
                <p className="font-jost" style={{ ...body, marginTop: 6 }}>{f.a}</p>
              </div>
            ))}
          </section>
        </div>
        <ContactSection settings={settings} />
      </main>
      <FooterSection settings={settings} />
    </>
  )
}
