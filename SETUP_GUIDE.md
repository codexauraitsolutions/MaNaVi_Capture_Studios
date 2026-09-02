# 🚀 MaNaVi Capture Studios — Next.js Setup Guide
## Next.js 14 + Supabase + Cloudinary

---

## STEP 1 — Install Node.js (if not already)
Download from https://nodejs.org → choose LTS version → install

---

## STEP 2 — Extract & Open Project

```cmd
# Extract the zip, then open terminal in the folder:
cd idiots-nextjs
```

---

## STEP 3 — Create your .env.local file

1. Find the file `.env.local.example` in the folder
2. Make a copy and rename it to `.env.local`
3. Fill in your keys:

```
NEXT_PUBLIC_SUPABASE_URL=         ← from Supabase Dashboard → Settings → API
NEXT_PUBLIC_SUPABASE_ANON_KEY=    ← from Supabase Dashboard → Settings → API
SUPABASE_SERVICE_ROLE_KEY=        ← from Supabase Dashboard → Settings → API

NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=  ← from Cloudinary Dashboard
CLOUDINARY_API_KEY=                 ← from Cloudinary Dashboard
CLOUDINARY_API_SECRET=              ← from Cloudinary Dashboard
CLOUDINARY_UPLOAD_PRESET=idiots-photography-upload
```

---

## STEP 4 — Install & Run

```cmd
npm install
npm run dev
```

Open browser → http://localhost:3000

---

## STEP 5 — View Your Website

| URL                               | What it is                  |
|-----------------------------------|-----------------------------|
| http://localhost:3000             | 🌐 Public website           |
| http://localhost:3000/admin/dashboard   | 📊 Admin dashboard  |
| http://localhost:3000/admin/images      | 🖼 Upload photos    |
| http://localhost:3000/admin/inquiries   | 📩 View bookings    |
| http://localhost:3000/admin/settings    | ⚙️ Edit content     |

---

## STEP 6 — Upload Your First Photo

1. Go to http://localhost:3000/admin/images
2. Select section (hero / portfolio / gallery_strip)
3. Drag & drop your photo
4. It uploads to Cloudinary → saves to Supabase → appears on website instantly ✅

---

## STEP 7 — Deploy to Vercel (Go Live!)

1. Push your code to GitHub (create free account at github.com)
2. Go to https://vercel.com → Sign up with GitHub
3. Click "New Project" → import your GitHub repo
4. Add all your .env.local variables in Vercel's "Environment Variables" section
5. Click Deploy → your site is live in ~2 minutes! 🎉

Your website will be at: https://idiots-photography.vercel.app (or custom domain)

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx              ← Homepage (fetches from Supabase)
│   ├── layout.tsx            ← Fonts, metadata, toast notifications
│   ├── globals.css           ← All custom CSS
│   ├── admin/
│   │   ├── dashboard/        ← Stats overview
│   │   ├── images/           ← Upload & manage photos (Cloudinary)
│   │   ├── testimonials/     ← Add/edit reviews
│   │   ├── inquiries/        ← View contact form submissions
│   │   └── settings/         ← Edit all site text
│   └── api/
│       ├── upload/           ← Handles Cloudinary uploads
│       ├── images/           ← Images CRUD
│       ├── testimonials/     ← Testimonials CRUD
│       ├── inquiries/        ← Inquiries management
│       └── settings/         ← Site settings
├── components/
│   ├── sections/             ← All homepage sections (Hero, About, etc.)
│   └── ui/                   ← Cursor effect, scroll reveal
├── lib/
│   ├── supabase.ts           ← Database client + helpers
│   └── cloudinary.ts        ← Image upload helper
└── types/
    └── index.ts              ← TypeScript types
```

---

## How Image Upload Works

```
You pick photo in admin
        ↓
Upload API (/api/upload)
        ↓
Cloudinary → stores original + creates WebP thumbnail
        ↓
Supabase → saves URLs + metadata to images table
        ↓
Homepage → fetches from Supabase, shows Cloudinary image
        ↓
Next.js Image → auto-optimizes for mobile/desktop
```

---

## Next Steps After Launch

- [ ] Set up custom domain (buy on GoDaddy, point to Vercel)
- [ ] Add Google Analytics
- [ ] Add more pages: /gallery, /packages, /about
- [ ] Set up email notifications for new inquiries (Resend.com)
- [ ] Add availability calendar (Google Calendar API)
```
