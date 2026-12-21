import RaporDemoPageBIZ from "@/components/pages/RaporDemoPageBIZ";
import JsonLd from "@/components/seo/JsonLd";
import { absoluteURL } from "@/lib/site";
import type { Metadata } from "next";
import { Stack_Sans_Headline } from "next/font/google";

const stackSansHeadline = Stack_Sans_Headline({
  subsets: ["latin"],
  variable: "--font-rapor-headline",
});

export const metadata: Metadata = {
  title: "Demo Rapor AI: Assessment, Bukti Kerja & Dampak per Divisi",
  description:
    "Coba demo Rapor AI Ailene dengan data sintetis: tampilan siswa, validasi champion, rapor sponsor, tren kuartalan, dan business case Demo Day dengan asumsi transparan.",
  alternates: { canonical: "/rapor-ai" },
  openGraph: {
    url: "/rapor-ai",
    title: "Demo Rapor AI Perusahaan | Ailene",
    description:
      "Dari assessment ke bukti kerja dan keputusan sponsor. Demo produk interaktif dengan data sintetis berlabel.",
  },
};

export default function Page() {
  return (
    <>
      <JsonLd
        graph={[
          {
            "@type": "WebPage",
            "@id": absoluteURL("/rapor-ai#webpage"),
            url: absoluteURL("/rapor-ai"),
            name: "Demo Rapor AI Perusahaan",
            description:
              "Demo produk dengan data sintetis: assessment, bukti kerja, validasi champion, dan rapor sponsor.",
            inLanguage: "id-ID",
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Ailene for Business",
                item: absoluteURL("/"),
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "LMS",
                item: absoluteURL("/lms"),
              },
              {
                "@type": "ListItem",
                position: 3,
                name: "Demo Rapor AI",
                item: absoluteURL("/rapor-ai"),
              },
            ],
          },
        ]}
      />
      <div className={stackSansHeadline.variable}>
        <RaporDemoPageBIZ />
      </div>
    </>
  );
}
