// src/lib/services.ts
// ─────────────────────────────────────────────────────────────
// Everything the studio offers — edit this one file to add, remove or
// reword a service. Used by the website, the contact form and the admin.
//
// Photos and clips in the "portfolio" section are filed under a service and
// (for weddings) an event using images.tags, e.g. ['weddings', 'Haldi'].
// ─────────────────────────────────────────────────────────────

export interface Service {
  slug:        string   // stored in the database — don't rename once photos use it
  label:       string
  icon:        string
  description: string
  core?:       boolean
}

export const WEDDING_EVENTS = [
  'Engagement', 'Haldi', 'Mehndi', 'Sangeet', 'Pellikuthuru / Pellikoduku', 'Muhurtham', 'Reception', 'Vratham',
]

export const SERVICES: Service[] = [
  { slug:'weddings',    label:'Weddings',                    icon:'💍', core:true, description:'Every ceremony, from the first haldi smile to the last reception dance — in candid and traditional coverage.' },
  { slug:'pre-wedding', label:'Pre-Wedding Shoots',          icon:'📸', description:'A relaxed session at a location you love, telling your story before the big day.' },
  { slug:'cinematic',   label:'Cinematic Videos',            icon:'🎬', description:'Your event filmed and edited like a movie, with music, colour and emotion.' },
  { slug:'trailers',    label:'Cinema Trailers & Teasers',   icon:'🎞', description:'Short, powerful cuts made to share — wedding teasers, film trailers and promos.' },
  { slug:'podcasts',    label:'Podcasts',                    icon:'🎙', description:'Podcast recording with clean sound, considered lighting and ready-to-publish edits.' },
  { slug:'family',      label:'Birthdays & Family Functions', icon:'🎂', description:'Birthdays, baby showers, housewarmings and the gatherings your family will talk about.' },
  { slug:'corporate',   label:'Corporate Events',            icon:'🏢', description:'Conferences, launches and team events, covered professionally in photo and video.' },
  { slug:'brand',       label:'Brand & Product Shoots',      icon:'🛍', description:'Photos and ad films that help your product or business look its best.' },
  { slug:'reels',       label:'Reels & Social Media',        icon:'📱', description:'Vertical edits made for Instagram and YouTube Shorts.' },
]

/** Choices for the contact form and the admin schedule */
export const EVENT_TYPES = [
  'Wedding', 'Pre-Wedding Shoot', 'Engagement', 'Destination Wedding', 'Traditional Ceremony',
  'Cinematic Video', 'Cinema Trailer / Teaser', 'Podcast', 'Birthday / Family Function',
  'Corporate Event', 'Brand / Product Shoot', 'Reels / Social Media', 'Other',
]

interface Tagged { tags?: string[] | null }

/** Portfolio items without a service tag are weddings (everything uploaded before services existed) */
export const serviceOf = (m: Tagged) => SERVICES.find(s => m.tags?.includes(s.slug))?.slug ?? 'weddings'
export const weddingEventOf = (m: Tagged) => WEDDING_EVENTS.find(e => m.tags?.includes(e)) ?? ''
export const portfolioTags = (service: string, event: string) =>
  [service, service === 'weddings' ? event : ''].filter(Boolean)
