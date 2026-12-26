// Public marketing host; the apex serves these same pages, so canonicals point here.
export const SITE_URL =
  process.env.NEXT_PUBLIC_DOMAIN_MODE === "local"
    ? "https://biz.example.com:3000"
    : "https://biz.ailene.id";

// The only Ailene WhatsApp number, connected to the OS inbox (Incredium); chats sent here appear in OS Chat.
export const WHATSAPP_URL = "https://wa.me/6281299579777";
export const INBOX_WHATSAPP_URL = WHATSAPP_URL;
export const ARTICLE_WHATSAPP_URL = INBOX_WHATSAPP_URL;
export const BUSINESS_INSTAGRAM_URL = "https://www.instagram.com/ailene.business/";
export const BUSINESS_PHONE = "+62 812-9957-9777";

export const siteProfile = {
  name: "Ailene",
  tagline: "AI Adoption Training for Organizations",
  description:
    "Ailene membantu organisasi bergerak dari AI training menuju adopsi yang terlihat, terukur, dan berlanjut di pekerjaan sehari-hari.",
  phone: BUSINESS_PHONE,
  areaServed: "ID",
  locale: "id_ID",
  logo: `${SITE_URL}/android-chrome-512x512.png`,
  ogImage: `${SITE_URL}/biz/hero-training.jpg`,
} as const;

export function absoluteURL(path: string) {
  return new URL(path, SITE_URL).toString();
}
