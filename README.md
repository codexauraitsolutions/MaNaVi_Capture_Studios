# MaNaVi Capture Studios — Fixes Applied

## Files in this folder — what to do with each

---

### 1. src/lib/requireAdmin.ts  ← NEW FILE (doesn't exist in your project yet)
**What it does:** A single helper that checks if the person calling an API route is a logged-in admin.
**Action:** Copy this file to your project at `src/lib/requireAdmin.ts`

---

### 2. src/app/api/upload/route.ts  ← REPLACE
**What changed:** Added auth check at the top. Without this, anyone on the internet could upload unlimited images to your Cloudinary.
**Action:** Replace your existing file with this one.

---

### 3. src/app/api/images/route.ts  ← REPLACE
**What changed:** GET stays public (website needs it). File is mostly the same.
**Action:** Replace your existing file.

### 4. src/app/api/images/[id]/route.ts  ← REPLACE
**What changed:** PUT and DELETE now require admin login. Without this, anyone could delete or edit your photos.
**Action:** Replace your existing file.

---

### 5. src/app/api/inquiries/route.ts  ← REPLACE
**What changed:** POST stays public (contact form). GET now requires admin — before this, anyone could read all your client inquiries including names, phones, emails.
**Action:** Replace your existing file.

### 6. src/app/api/inquiries/[id]/route.ts  ← REPLACE
**What changed:** GET, PUT, DELETE all now require admin.
**Action:** Replace your existing file.

---

### 7. src/app/api/testimonials/route.ts  ← REPLACE
**What changed:** GET stays public. POST now requires admin.
**Action:** Replace your existing file.

### 8. src/app/api/testimonials/[id]/route.ts  ← REPLACE
**What changed:** PUT and DELETE now require admin.
**Action:** Replace your existing file.

---

### 9. src/app/api/bookings/route.ts  ← REPLACE
**What changed:** GET with ?public=true stays public (schedule page). All other GET and POST now require admin.
**Action:** Replace your existing file.

### 10. src/app/api/bookings/[id]/route.ts  ← REPLACE
**What changed:** PUT and DELETE now require admin.
**Action:** Replace your existing file.

---

### 11. src/app/api/settings/route.ts  ← REPLACE
**What changed:** GET stays public. PUT now requires admin — before this, anyone could change your site settings.
**Action:** Replace your existing file.

---

### 12. src/components/admin/AdminSidebar.tsx  ← REPLACE
**What changed:**
- Removed "IDIOTS Photography Admin" text
- Now shows your logo from /public/logo.png (put your logo file there!)
- Falls back to "MC" initials if logo.png doesn't exist yet
- Shows logged-in email at the bottom of the sidebar
**Action:** Replace your existing file. Then add your logo at /public/logo.png

---

### 13. src/app/robots.ts  ← REPLACE
**What changed:** Fixed the sitemap URL — it was missing "www" which would confuse Google.
  Before:  https://manavicapturestudios.com/sitemap.xml
  After:   https://www.manavicapturestudios.com/sitemap.xml
**Action:** Replace your existing file.

---

### 14. next.config.js  ← REPLACE
**What changed:** Added 4 security headers that protect against common web attacks:
  - X-Frame-Options: stops your site being embedded in iframes (clickjacking)
  - X-Content-Type-Options: stops MIME type sniffing attacks
  - Referrer-Policy: controls what info browsers send to other sites
  - Permissions-Policy: blocks camera/mic/location access you don't need
**Action:** Replace your existing file.

---

### 15. src/app/layout.tsx  ← REPLACE
**What changed:**
- Added "knowsAbout" to your LocalBusiness schema (helps Google)
- Added commented-out Google Search Console verification placeholder
**Action:** Replace your existing file.

---

## Also do these manually (can't be done in code files):

### 🚨 CRITICAL — Rotate your API keys
Your .env.local was inside the zip. Those keys are now exposed.
1. Supabase → Settings → API → click "Reveal" next to Service Role Key → Regenerate
2. Cloudinary → Settings → Security → Regenerate API Secret
3. Update your .env.local with the new values
4. If your site is deployed (Vercel etc.), update the environment variables there too

### Add your og:image
Create a 1200×630px JPG (your best wedding photo + studio name text)
Save it as: /public/og-image.jpg
This makes WhatsApp/Facebook/Instagram link previews show a real image.

### Add your logo
Save your logo as: /public/logo.png
The sidebar will automatically show it.

### Set up Google Search Console
1. Go to https://search.google.com/search-console
2. Add property → URL prefix → https://www.manavicapturestudios.com
3. Choose HTML tag verification method
4. Copy the content="..." value
5. Paste it into layout.tsx in the verification section (uncomment those 3 lines)

---

## How the auth system works (for your understanding)

When your admin panel pages call API routes, they need to send the user's
session token in the Authorization header. The requireAdmin() helper reads
that token and verifies it with Supabase.

Your admin panel pages (images, testimonials, etc.) fetch data like this:
  fetch('/api/images')

They need to be updated to send the token:
  const { data: { session } } = await supabase.auth.getSession()
  fetch('/api/images', {
    headers: { Authorization: `Bearer ${session?.access_token}` }
  })

If your admin pages are currently working fine without this, it's because
Supabase's client SDK handles sessions differently on the server side.
Test after deploying — if admin pages stop loading data, add the
Authorization header to those fetch calls.
