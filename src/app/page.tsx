import { getSiteSettings, getImagesBySection, getActiveTestimonials, getUpcomingBookings } from '@/lib/supabase'
import SplashScreen        from '@/components/ui/SplashScreen'
import CursorEffect        from '@/components/ui/CursorEffect'
import NavBar              from '@/components/sections/NavBar'
import HeroSection         from '@/components/sections/HeroSection'
import StatsBar            from '@/components/sections/StatsBar'
import AboutSection        from '@/components/sections/AboutSection'
import GalleryStrip        from '@/components/sections/GalleryStrip'
import PortfolioSection    from '@/components/sections/PortfolioSection'
import TestimonialsSection from '@/components/sections/TestimonialsSection'
import ScheduleSection     from '@/components/sections/ScheduleSection'
import ProcessSection      from '@/components/sections/ProcessSection'
import CTASection          from '@/components/sections/CTASection'
import ContactSection      from '@/components/sections/ContactSection'
import FooterSection       from '@/components/sections/FooterSection'

export const revalidate = 60

export default async function HomePage() {
  const [
    settings, heroImages, portfolioImages, galleryImages,
    aboutMainArr, aboutAccentArr, testimonials, bookings,
  ] = await Promise.all([
    getSiteSettings(),
    getImagesBySection('hero', 3),
    getImagesBySection('portfolio', 6),
    getImagesBySection('gallery_strip', 5),
    getImagesBySection('about_main', 1),
    getImagesBySection('about_accent', 1),
    getActiveTestimonials(),
    getUpcomingBookings(12),
  ])

  return (
    <>
      <SplashScreen />
      <CursorEffect />
      <NavBar              settings={settings} />
      <HeroSection         settings={settings} heroImages={heroImages} />
      <StatsBar            settings={settings} />
      <AboutSection        settings={settings} mainImage={aboutMainArr[0]} accentImage={aboutAccentArr[0]} />
      <GalleryStrip        images={galleryImages} />
      <PortfolioSection    images={portfolioImages} />
      <TestimonialsSection testimonials={testimonials} />
      <ScheduleSection     bookings={bookings} />
      <ProcessSection />
      <CTASection          settings={settings} portfolioImage={portfolioImages[0]} />
      <ContactSection      settings={settings} />
      <FooterSection       settings={settings} />
    </>
  )
}
