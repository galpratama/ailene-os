import localFont from "next/font/local";

// Every font is self-hosted: Google sometimes answers with URLs that break the Next.js build.

export const plusJakarta = localFont({
  src: "../public/fonts/plus-jakarta-sans.woff2",
  weight: "400 800",
  variable: "--font-plus-jakarta",
});

// Display face of the /specialist/<division> pages.
export const hostGrotesk = localFont({
  src: [
    { path: "../public/fonts/host-grotesk.woff2", weight: "300" },
    { path: "../public/fonts/host-grotesk.woff2", weight: "600" },
  ],
  variable: "--font-host-grotesk",
  preload: false,
});
