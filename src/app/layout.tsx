// src/app/layout.tsx
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wedding Photographer in Hyderabad | MaNaVi Capture Studios",
  description:
    "MaNaVi Capture Studios — Award-winning wedding photographers in Hyderabad. Candid photography, cinematic films & pre-wedding shoots. Book your free consultation today.",
  keywords: [
    "wedding photographer Hyderabad",
    "candid wedding photography Hyderabad",
    "pre-wedding shoot Hyderabad",
    "cinematic wedding films Hyderabad",
    "Telugu wedding photographer",
    "best wedding photographer Telangana",
    "MaNaVi Capture Studios",
  ],
  openGraph: {
    title: "Wedding Photographer in Hyderabad | MaNaVi Capture Studios",
    description:
      "Award-winning wedding photographers in Hyderabad. Candid photography, cinematic films & pre-wedding shoots.",
    url: "https://www.manavicapturestudios.com",
    siteName: "MaNaVi Capture Studios",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "https://www.manavicapturestudios.com/icon-v2.svg",
        width: 1200,
        height: 630,
        alt: "MaNaVi Capture Studios - Wedding Photographer in Hyderabad",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Wedding Photographer in Hyderabad | MaNaVi Capture Studios",
    description:
      "Award-winning wedding photographers in Hyderabad. Candid photography, cinematic films & pre-wedding shoots.",
    images: ["https://www.manavicapturestudios.com/og-image.jpg"],
  },
  alternates: {
    canonical: "https://www.manavicapturestudios.com",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

// Explicit viewport — makes the page lay out at the device width instead of
// being rendered wide and then panned sideways. `viewportFit: "cover"` lets the
// dark background run under the notch/home indicator on modern phones.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
  themeColor: "#0A0A0A",
};

const schemaData = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  additionalType: "https://schema.org/Photographer",
  name: "MaNaVi Capture Studios",
  description:
    "Professional wedding photographers in Hyderabad specializing in candid photography and cinematic wedding films.",
  url: "https://www.manavicapturestudios.com",
  telephone: "+91-9989472685",
  email: "contact@manavicapturestudios.com",
  knowsAbout: [
    "Wedding Photography",
    "Candid Photography",
    "Cinematic Wedding Films",
    "Pre-wedding Shoots",
    "Telugu Wedding Photography",
    "Engagement Photography",
  ],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Hyderabad",
    addressRegion: "Telangana",
    addressCountry: "IN",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: "17.3850",
    longitude: "78.4867",
  },
  image: "https://www.manavicapturestudios.com/og-image.jpg",
  priceRange: "₹₹₹",
  openingHours: "Mo-Sa 09:00-19:00",
  sameAs: [
    "https://www.instagram.com/manavicapturestudios",
    "https://www.facebook.com/manavicapturestudios",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/* Favicon configuration - ADD THIS SECTION */}
        
      </head>
      <body>
        {children}
                {/* TestGoogle Analytics */}

        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-2QH30PGRW3"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-2QH30PGRW3');
          `}
        </Script>

        {/* Local Business Schema */}
        <Script
          id="local-business-schema"
          type="application/ld+json"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schemaData),
          }}
        />
      </body>
    </html>
  );
}