# 🚀 MaNaVi Capture Studios — Next.js Setup Guide
## Next.js 14 + Supabase + AWS S3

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
ADMIN_EMAILS=                     ← your admin login email(s), comma-separated

S3_REGION=ap-south-1                ← bucket region (Mumbai)
S3_BUCKET=manavi-capture-studios-media
S3_ACCESS_KEY_ID=                   ← IAM user access key (see "AWS S3 image storage" below)
S3_SECRET_ACCESS_KEY=               ← IAM user secret key
S3_PUBLIC_URL=                      ← optional, CloudFront domain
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
4. It uploads to AWS S3 → saves to Supabase → appears on website instantly ✅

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
│   │   ├── images/           ← Upload & manage photos (S3)
│   │   ├── testimonials/     ← Add/edit reviews
│   │   ├── inquiries/        ← View contact form submissions
│   │   └── settings/         ← Edit all site text
│   └── api/
│       ├── upload/           ← Presigned S3 uploads + saving
│       ├── images/           ← Images CRUD
│       ├── testimonials/     ← Testimonials CRUD
│       ├── inquiries/        ← Inquiries management
│       └── settings/         ← Site settings
├── components/
│   ├── sections/             ← All homepage sections (Hero, About, etc.)
│   └── ui/                   ← Cursor effect, scroll reveal
├── lib/
│   ├── supabase.ts           ← Database client + helpers
│   └── s3.ts                ← S3 storage helper
└── types/
    └── index.ts              ← TypeScript types
```

---

## How Image Upload Works

```
You pick photo in admin
        ↓
Browser creates: original (untouched) + large (≤2560px) + thumb (≤900px WebP)
        ↓
/api/upload { action: 'presign' } → short-lived S3 upload URLs
        ↓
Browser uploads the 3 files directly to S3 (no Vercel 4.5MB limit)
        ↓
/api/upload { action: 'save' } → checks files exist in S3 → saves row in Supabase
        ↓
Homepage refreshes automatically and shows the new photo first
```

### S3 folder layout

```
manavi-capture-studios-media/
└── images/
    └── <section>/            hero, portfolio, gallery_strip, about_main, about_accent
        └── <yyyy>/<mm>/
            └── <uuid>/       one folder per photo (deleted together)
                ├── original.jpg
                ├── large.jpg     ← shown on the website
                └── thumb.webp    ← grids + admin
```

---

## AWS S3 image storage (one-time setup)

Ready-made JSON files are in the `aws/` folder. If you pick a different bucket
name, replace `manavi-capture-studios-media` inside those files.

1. **Create the bucket** — AWS Console → S3 → *Create bucket*
   - Name: `manavi-capture-studios-media` · Region: **Asia Pacific (Mumbai) ap-south-1**
   - Object Ownership: *ACLs disabled*
   - Block Public Access: untick **only** the two “…bucket policies” options (keep both ACL options ticked)
   - Other settings: defaults → *Create bucket*
2. **Public read for website images** — bucket → *Permissions* → *Bucket policy* → paste `aws/s3-bucket-policy.json`
   (only the `images/` folder becomes public)
3. **CORS (lets the admin panel upload)** — *Permissions* → *CORS* → paste `aws/s3-cors.json`
4. **IAM user for the app** — IAM → *Users* → *Create user* `manavi-website-uploader` (no console access)
   → *Attach policies directly* → *Create policy* → JSON → paste `aws/iam-upload-policy.json`
   → name `ManaviSiteImagesUpload` → attach to the user
5. **Access key** — user → *Security credentials* → *Create access key* → “Application running outside AWS”
   → copy key ID + secret (secret is shown only once)
6. **Environment variables** — add `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`
   to `.env.local` **and** Vercel → Project → Settings → Environment Variables, then redeploy.
   (Names are `S3_*`, not `AWS_*`, because Vercel reserves `AWS_*`.)
7. *(Optional, later)* Put CloudFront in front of the bucket and set `S3_PUBLIC_URL=https://dxxxx.cloudfront.net`.

---

## Next Steps After Launch

- [ ] Set up custom domain (buy on GoDaddy, point to Vercel)
- [ ] Add Google Analytics
- [ ] Add more pages: /gallery, /packages, /about
- [ ] Set up email notifications for new inquiries (Resend.com)
- [ ] Add availability calendar (Google Calendar API)
```
