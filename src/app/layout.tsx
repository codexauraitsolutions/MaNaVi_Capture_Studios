// src/app/layout.tsx
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { HOME_DESCRIPTION, HOME_TITLE, SITE } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-IN">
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
            // Count real visitors only: not local testing, not the admin panel
            if (!/(^|\\.)manavicapturestudios\\.com$/.test(location.hostname) || /^\\/(admin|login)/.test(location.pathname)) window['ga-disable-G-2QH30PGRW3'] = true;
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-2QH30PGRW3');
          `}
        </Script>
      </body>
    </html>
  );
}