import { Host_Grotesk, Plus_Jakarta_Sans } from "next/font/google";

export const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
});

// Display face of the dark finance page; not preloaded because every division shares the module.
export const hostGrotesk = Host_Grotesk({
  subsets: ["latin"],
  weight: "300",
  variable: "--font-host-grotesk",
  preload: false,
});
