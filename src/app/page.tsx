import type { Metadata } from 'next'
import { getSiteSettings, getImagesBySection, getActiveTestimonials, getUpcomingBookings } from '@/lib/supabase'
import { Toaster }         from 'react-hot-toast'
import SplashScreen        from '@/components/ui/SplashScreen'
import CursorEffect        from '@/components/ui/CursorEffect'
import NavBar              from '@/components/sections/NavBar'
import HeroSection         from '@/components/sections/HeroSection'
import StatsBar            from '@/components/sections/StatsBar'
import AboutSection        from '@/components/sections/AboutSection'
import GalleryStrip        from '@/components/sections/GalleryStrip'
import ServicesSection     from '@/components/sections/ServicesSection'
import PortfolioSection    from '@/components/sections/PortfolioSection'
import TestimonialsSection from '@/components/sections/TestimonialsSection'
import ScheduleSection     from '@/components/sections/ScheduleSection'
import ProcessSection      from '@/components/sections/ProcessSection'
import CTASection          from '@/components/sections/CTASection'
import ContactSection      from '@/components/sections/ContactSection'
import FooterSection       from '@/components/sections/FooterSection'
import { serviceOf }       from '@/lib/services'
import { isVideo }         from '@/lib/media'
import { HOME_DESCRIPTION, HOME_TITLE, NAME, SITE, businessData, shareImages } from '@/lib/seo'
import JsonLd              from '@/components/ui/JsonLd'

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  const images = shareImages([...await getImagesBySection('portfolio', 20), ...await getImagesBySection('hero', 3)])
  return {
    alternates: { canonical: SITE },
    openGraph: { title: HOME_TITLE, description: HOME_DESCRIPTION, url: SITE, siteName: NAME, locale: 'en_IN', type: 'website', images },
    twitter: { card: 'summary_large_image', title: HOME_TITLE, description: HOME_DESCRIPTION, images: images.map(i => i.url) },
  }
}

export default async function HomePage() {
  const [
    settings, heroImages, portfolioImages, galleryImages,
    aboutMainArr, aboutAccentArr, testimonials, bookings,
  ] = await Promise.all([
    getSiteSettings(),
    getImagesBySection('hero', 3),
    getImagesBySection('portfolio', 120),
    getImagesBySection('gallery_strip', 5),
    getImagesBySection('about_main', 1),
    getImagesBySection('about_accent', 1),
    getActiveTestimonials(),
    getUpcomingBookings(12),
  ])

  return (
    <>
      {/* Shows the contact form's success / error messages */}
      <Toaster
        position="top-center"
        toastOptions={{ duration: 6000, style: { background: '#1C1C1C', color: '#FAF8F4', border: '1px solid rgba(255,255,255,0.1)', fontSize: 13 } }}
      />
      <JsonLd data={businessData(settings, shareImages([...portfolioImages, ...heroImages])[0]?.url)} />
      <SplashScreen />
      <CursorEffect />
      <NavBar              settings={settings} />
      <HeroSection         settings={settings} heroImages={heroImages} />
      <StatsBar            settings={settings} />
      <AboutSection        settings={settings} mainImage={aboutMainArr[0]} accentImage={aboutAccentArr[0]} />
      <GalleryStrip        images={galleryImages} />
      <ServicesSection     withWork={[...new Set(portfolioImages.map(serviceOf))]} />
      <PortfolioSection    images={portfolioImages} />
      <TestimonialsSection testimonials={testimonials} />
      <ScheduleSection     bookings={bookings} />
      <ProcessSection />
      <CTASection          settings={settings} portfolioImage={portfolioImages.find(img => !isVideo(img.format))} />
      <ContactSection      settings={settings} />
      <FooterSection       settings={settings} />
    </>
  )
}
