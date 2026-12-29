import localFont from "next/font/local";

const stackSansText = localFont({
  src: "../public/fonts/stack-sans-text.woff2",
  weight: "200 700",
  variable: "--font-stack-text",
});

const stackSansHeadline = localFont({
  src: "../public/fonts/stack-sans-headline.woff2",
  weight: "200 700",
  variable: "--font-stack-headline",
});

// OS-only type; anything portaled out of the OS wrapper (tooltips) needs this class too.
export const osTypeClassName = `${stackSansText.variable} ${stackSansHeadline.variable} os-type`;
