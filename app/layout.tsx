import type { Metadata } from "next";
import localFont from "next/font/local";
import GoogleTagManager from "@/components/analytics/GoogleTagManager";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  // Lets every page express canonical/OG URLs as plain paths.
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

// Not preloaded: OS and biz each set their own body font, so these are fallbacks that would only compete with the hero's font.
const geistSans = localFont({
  src: "../public/fonts/geist.woff2",
  weight: "100 900",
  variable: "--font-geist-sans",
  preload: false,
});

const geistMono = localFont({
  src: "../public/fonts/geist-mono.woff2",
  weight: "100 900",
  variable: "--font-geist-mono",
  preload: false,
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Single container for every sub-app; renders nothing until BD/Marketing supplies the ID.
  const googleTagManagerId = process.env.NEXT_PUBLIC_GOOGLE_TAG_MANAGER_ID;

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      {googleTagManagerId && <GoogleTagManager gtmId={googleTagManagerId} />}
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {/* GoogleTagManager only emits the script, so the no-JS fallback is hand-written here. */}
        {googleTagManagerId && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${googleTagManagerId}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        )}
        {/* Query + Google OAuth providers live in the OS layout, so the marketing site never loads them. */}
        {children}
      </body>
    </html>
  );
}
