export type ImageSection =
  | 'hero' | 'portfolio' | 'gallery_strip' | 'about_main' | 'about_accent'

export type EventType = string   // choices live in src/lib/services.ts

export type InquiryStatus = 'new' | 'read' | 'replied' | 'booked' | 'closed'

export interface SiteImage {
  id:            string
  filename:      string
  original_url:  string
  thumbnail_url: string
  public_id:     string
  file_size:     number
  width:         number
  height:        number
  format:        string
  title:         string
  caption:       string
  couple_name:   string
  location:      string
  event_date:    string
  tags:          string[]
  section:       ImageSection
  active:        boolean
  sort_order:    number
  created_at:    string
  updated_at:    string
}

export interface Testimonial {
  id:          string
  couple_name: string
  event_type:  EventType
  venue:       string
  event_date:  string
  message:     string
  rating:      number
  avatar_url:  string
  active:      boolean
  sort_order:  number
  created_at:  string
  location:    string

}

export interface Inquiry {
  id:                 string
  name:               string
  email:              string
  phone:              string
  event_date:         string | null
  event_date_display: string
  event_type:         EventType
  venue:              string
  city:               string
  budget:             string
  message:            string
  status:             InquiryStatus
  admin_notes:        string
  source:             string
  created_at:         string
  replied_at:         string | null
}

export interface Package {
  id:            string
  name:          string
  slug:          string
  description:   string
  price:         number
  price_display: string
  price_suffix:  string
  icon:          string
  sort_order:    number
  active:        boolean
  featured:      boolean
}

export interface SiteSettings {
  hero_title_line1:  string
  hero_title_line2:  string
  hero_title_line3:  string
  hero_description:  string
  about_title:       string
  about_text1:       string
  about_text2:       string
  stat_weddings:     string
  stat_years:        string
  stat_happy:        string
  stat_awards:       string
  site_title:        string
  tagline:           string
  phone1:            string
  phone2:            string
  email:             string
  address:           string
  instagram_url:     string
  facebook_url:      string
  youtube_url:       string
  meta_title:        string
  meta_description:  string
  [key: string]:     string
}

export interface DashboardStats {
  active_images:       number
  total_images:        number
  active_testimonials: number
  total_inquiries:     number
  new_inquiries:       number
  confirmed_bookings:  number
  upcoming_bookings:   number
}

export interface InquiryFormData {
  name:        string
  email:       string
  phone:       string
  event_date:  string
  event_type:  EventType
  venue:       string
  budget:      string
  message:     string
}

export type BookingStatus = 'confirmed' | 'tentative' | 'completed' | 'cancelled'

export interface Booking {
  id:          string
  couple_name: string
  event_type:  string
  event_date:  string
  venue?:      string
  location?:   string
  city:        string
  notes?:      string   // internal — never sent to the public site
  status:      BookingStatus
  show_public: boolean
  created_at:  string
  updated_at:  string
}
