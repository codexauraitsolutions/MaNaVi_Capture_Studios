// src/lib/seo.ts — everything search engines read: site facts, city pages, business data
import { SERVICES } from '@/lib/services'
import { isVideo } from '@/lib/media'
import type { SiteImage } from '@/types'

export const SITE = 'https://www.manavicapturestudios.com'
export const NAME = 'MaNaVi Capture Studios'
export const HOME_TITLE = 'Wedding Photographers in Hyderabad & Vijayawada | MaNaVi'
export const HOME_DESCRIPTION =
  'MaNaVi Capture Studios: candid wedding photography, cinematic wedding films and pre-wedding shoots in Hyderabad and Vijayawada. Book a free consultation.'

/** The phone setting can hold several numbers; a call link must dial only the first */
export const telHref = (phone?: string) => `tel:${(phone ?? '').split(/[,/]/)[0].replace(/[^\d+]/g, '')}`

/** A real photo from the admin for link previews, or none */
export const shareImages = (images: SiteImage[]) =>
  images.filter(i => !isVideo(i.format)).slice(0, 1).map(i => ({ url: i.original_url, alt: `Wedding photography by ${NAME}` }))

export interface LandingPage {
  slug:        string
  menu:        string
  city?:       string       // also picks matching portfolio photos
  title:       string
  description: string
  heading:     [string, string]   // second part is shown in gold
  intro:       string[]
  sections:    { title: string; text: string; items?: { name: string; text: string }[] }[]
  faqs:        { q: string; a: string }[]
}

export const LANDING_PAGES: LandingPage[] = [
  {
    slug: 'wedding-photographer-vijayawada',
    menu: 'Vijayawada',
    city: 'Vijayawada',
    title: 'Wedding Photographer in Vijayawada | Candid & Cinematic | MaNaVi',
    description: 'Wedding photographers in Vijayawada for candid photos, cinematic films and pre-wedding shoots. Telugu weddings across Vijayawada, Guntur and Amaravati.',
    heading: ['Wedding Photographer in', 'Vijayawada'],
    intro: [
      'A Telugu wedding moves quickly. The jeelakarra bellam is over in seconds, the talambralu is pure laughter, and nobody can ask for it again. MaNaVi Capture Studios photographs and films weddings in Vijayawada with one aim: that you never have to wish someone had caught that moment.',
      'We cover the whole celebration, from the pellikuthuru morning at home to the reception stage, in candid photography, traditional photography and cinematic video.',
    ],
    sections: [
      {
        title: 'The ceremonies we cover',
        text: 'Each ritual needs something different from a photographer, so we plan every event separately.',
        items: [
          { name: 'Pellikuthuru & Pellikoduku', text: 'Turmeric, family and morning light at home. We keep the team small so the house stays relaxed.' },
          { name: 'Haldi & Mehndi', text: 'Colour, music and movement, photographed candidly.' },
          { name: 'Muhurtham', text: 'Jeelakarra bellam, mangalyadharanam and talambralu, with positions agreed beforehand so no one blocks the family’s view.' },
          { name: 'Reception & Vratham', text: 'Family portraits, stage coverage and the quiet of the Satyanarayana Vratham.' },
        ],
      },
      {
        title: 'Pre-wedding shoots around Vijayawada',
        text: 'The Krishna river gives Vijayawada a softer look than most cities. Couples often consider Bhavani Island, the riverfront near Prakasam Barrage, and the Undavalli Caves. Early morning is usually calmer, with gentler light than midday.',
      },
      {
        title: 'Where we work',
        text: 'Vijayawada and nearby towns, including Guntur, Mangalagiri, Amaravati, Gannavaram, Tenali, Eluru and Machilipatnam. If your venue is elsewhere in Andhra Pradesh, ask us.',
      },
    ],
    faqs: [
      { q: 'How much does wedding photography cost in Vijayawada?', a: 'It depends on how many events you want covered, the hours, and whether you need photos, video or both. Send us your dates and events and we will give you a clear quote.' },
      { q: 'Our muhurtham is late at night or before sunrise. Can you cover it?', a: 'Tell us the muhurtham time when you enquire. We plan the team and lighting around it.' },
      { q: 'When will we get our photos?', a: 'Your edited gallery is ready within 4–6 weeks of the wedding, delivered through a private link. Albums can be made and shipped to you.' },
    ],
  },
  {
    slug: 'wedding-photographer-hyderabad',
    menu: 'Hyderabad',
    city: 'Hyderabad',
    title: 'Wedding Photographer in Hyderabad | Candid & Cinematic | MaNaVi',
    description: 'Candid wedding photographers in Hyderabad for weddings, sangeets, receptions and pre-wedding shoots, with cinematic wedding films. Check your date with MaNaVi.',
    heading: ['Wedding Photographer in', 'Hyderabad'],
    intro: [
      'Hyderabad weddings rarely fit into one day or one place. The haldi is at home, the sangeet is in a banquet hall, the muhurtham is across the city, and guests are stuck in traffic in between. MaNaVi Capture Studios plans the photography around all of it, so you can simply be there.',
      'Our style is candid first: real expressions, with enough traditional coverage that every family member is in the album.',
    ],
    sections: [
      {
        title: 'What couples book us for',
        text: 'Choose a single event or the complete wedding.',
        items: [
          { name: 'Candid photography', text: 'We blend in and photograph people as they are, instead of stopping the day for poses.' },
          { name: 'Cinematic wedding films', text: 'Your wedding filmed and edited like a movie, plus a short teaser made for sharing.' },
          { name: 'Sangeet & reception', text: 'Stage light, dance floors and big guest lists, covered in photo and video.' },
          { name: 'Engagement & pre-wedding', text: 'A relaxed session before the wedding, and a good way to get comfortable with the camera.' },
        ],
      },
      {
        title: 'Planning around your venue',
        text: 'Banquet halls, convention centres, farmhouses and lawns all need different lighting. We look at your venue and build a shot list before the wedding day, including travel time between events.',
      },
      {
        title: 'Where we work',
        text: 'Across Hyderabad and Secunderabad, including Gachibowli, Madhapur, Jubilee Hills, Banjara Hills, Kukatpally, Kompally and Shamshabad. If your venue is elsewhere in Telangana, ask us.',
      },
    ],
    faqs: [
      { q: 'How much does a wedding photographer cost in Hyderabad?', a: 'The price depends on the number of events, the size of the team, and whether you want a cinematic film with the photos. Share your dates and we will send a quote for exactly what you need.' },
      { q: 'What is the difference between candid and traditional photography?', a: 'Traditional photography covers posed family portraits and each ritual in order. Candid photography captures natural moments as they happen. Most couples want both, and we cover both.' },
      { q: 'How early should we book?', a: 'As soon as your muhurtham date is fixed. Many weddings fall on the same auspicious dates, so those go first.' },
    ],
  },
  {
    slug: 'pre-wedding-photoshoot-locations',
    menu: 'Pre-Wedding',
    title: 'Pre-Wedding Photoshoot Locations: Hyderabad & Vijayawada',
    description: 'Pre-wedding photoshoot ideas in Hyderabad and Vijayawada: forts, lakes, river islands and caves, with tips on light, outfits and permissions.',
    heading: ['Pre-Wedding Shoot Locations in', 'Hyderabad & Vijayawada'],
    intro: [
      'The right place makes a pre-wedding shoot easy. These are locations worth considering in both cities, with what each one suits.',
      'Rules, fees and timings change. Always confirm camera permission with the site before you fix a date.',
    ],
    sections: [
      {
        title: 'Hyderabad',
        text: 'Heritage stone, lakes and city lights, often within one day.',
        items: [
          { name: 'Golconda Fort', text: 'Arches, ramparts and wide views. Suits traditional and royal outfits. Wear shoes you can climb in.' },
          { name: 'Qutb Shahi Tombs', text: 'Domes, gardens and symmetrical frames for a calm, classic look.' },
          { name: 'Durgam Cheruvu', text: 'A lake and cable bridge in the middle of the city, best for modern outfits and evening lights.' },
          { name: 'Osman Sagar (Gandipet)', text: 'Open sky and water on the edge of the city, good for sunset frames.' },
          { name: 'Ramoji Film City', text: 'Many film-style backdrops in one place, which helps if the weather is uncertain.' },
        ],
      },
      {
        title: 'Vijayawada',
        text: 'River, hills and rock-cut heritage, with a slower pace.',
        items: [
          { name: 'Bhavani Island', text: 'A green island in the Krishna, reached by boat from Punnami Ghat. Check boat timings and weather first.' },
          { name: 'Prakasam Barrage riverfront', text: 'Wide river views near the city. Quieter early in the morning and on weekdays.' },
          { name: 'Undavalli Caves', text: 'Rock-cut architecture a short drive from Vijayawada. Expect steep steps and uneven floors.' },
          { name: 'Gandhi Hill', text: 'Gardens and views over the city. Weekends are busy.' },
        ],
      },
      {
        title: 'Three things that make the photos better',
        text: 'Start early or finish at sunset, because midday light is harsh. Bring two outfits rather than five, so the time goes into photos. Choose two nearby places instead of crossing the city.',
      },
    ],
    faqs: [
      { q: 'When should we do the pre-wedding shoot?', a: 'Leave a few weeks before the wedding if you want to use the photos on invitations or screens. Tell us your date and we will plan backwards from it.' },
      { q: 'Can you make a video too?', a: 'Yes. We can film a pre-wedding video or a short teaser along with the photos.' },
    ],
  },
]

const BUSINESS_ID = `${SITE}/#business`

/** Business details for Google. Only facts the studio has published are included. */
export function businessData(settings: Record<string, string>, image?: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LocalBusiness', '@id': BUSINESS_ID, additionalType: 'https://schema.org/ProfessionalService',
        name: NAME, url: SITE, description: HOME_DESCRIPTION, logo: `${SITE}/logoo.png`, image: image || `${SITE}/logoo.png`,
        telephone: telHref(settings.phone1 || '+919989472685').slice(4),
        email: settings.email || 'contact@manavicapturestudios.com',
        address: { '@type': 'PostalAddress', addressLocality: 'Hyderabad', addressRegion: 'Telangana', addressCountry: 'IN' },
        areaServed: [
          { '@type': 'City', name: 'Hyderabad', containedInPlace: { '@type': 'State', name: 'Telangana' } },
          { '@type': 'City', name: 'Vijayawada', containedInPlace: { '@type': 'State', name: 'Andhra Pradesh' } },
        ],
        priceRange: '₹₹₹', openingHours: 'Mo-Sa 09:00-19:00',
        sameAs: [settings.instagram_url, settings.facebook_url, settings.youtube_url].filter(u => u?.startsWith('http')),
        hasOfferCatalog: {
          '@type': 'OfferCatalog', name: 'Photography and video services',
          itemListElement: SERVICES.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.label, description: s.description } })),
        },
      },
      { '@type': 'WebSite', '@id': `${SITE}/#website`, url: SITE, name: NAME, publisher: { '@id': BUSINESS_ID }, inLanguage: 'en-IN' },
    ],
  }
}

export function landingData(p: LandingPage) {
  const url = `${SITE}/${p.slug}`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
        { '@type': 'ListItem', position: 2, name: p.heading.join(' '), item: url },
      ] },
      ...(p.city ? [{
        '@type': 'Service', name: p.heading.join(' '), serviceType: 'Wedding photography', url, description: p.description,
        areaServed: { '@type': 'City', name: p.city }, provider: { '@id': BUSINESS_ID },
      }] : []),
    ],
  }
}
