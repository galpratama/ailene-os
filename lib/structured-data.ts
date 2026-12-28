import { programFormats, v2Faqs } from "@/lib/biz-programs-v2";
import { BUSINESS_INSTAGRAM_URL, SITE_URL, WHATSAPP_URL, siteProfile } from "@/lib/site";

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export function organizationSchema() {
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: siteProfile.name,
    url: `${SITE_URL}/`,
    logo: siteProfile.logo,
    image: siteProfile.ogImage,
    description: siteProfile.description,
    telephone: siteProfile.phone,
    sameAs: [BUSINESS_INSTAGRAM_URL],
    areaServed: siteProfile.areaServed,
    knowsLanguage: ["id", "en"],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      telephone: siteProfile.phone,
      url: WHATSAPP_URL,
      areaServed: siteProfile.areaServed,
      availableLanguage: ["Indonesian", "English"],
    },
  };
}

export function websiteSchema() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: siteProfile.name,
    description: siteProfile.description,
    inLanguage: "id-ID",
    publisher: { "@id": ORGANIZATION_ID },
  };
}

// One Course per program format, from the same facts as the visible comparison table.
export function courseSchemas() {
  return programFormats.map((program) => ({
    "@type": "Course",
    "@id": `${SITE_URL}/#program-${program.id}`,
    name: `${program.name} — Training AI untuk Perusahaan`,
    description: `${program.rows.fit}. ${program.rows.duration}. Output: ${program.rows.output}.`,
    url: `${SITE_URL}/${program.id === "sprint" ? "sprint" : "#program"}`,
    inLanguage: "id-ID",
    provider: { "@id": ORGANIZATION_ID },
    audience: {
      "@type": "EducationalAudience",
      educationalRole: "professional",
      audienceType: program.rows.fit,
    },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: program.mode === "Tatap muka" ? "onsite" : "blended",
      courseWorkload: program.duration,
      inLanguage: "id-ID",
      location: { "@type": "Country", name: "Indonesia" },
    },
  }));
}

// Quoted per engagement, so Service without a price beats Product with a fake one.
export function serviceSchemas() {
  return programFormats.map((program) => ({
    "@type": "Service",
    "@id": `${SITE_URL}/#service-${program.id}`,
    name: program.name,
    serviceType: "AI adoption training",
    description: `${program.rows.fit}. ${program.duration} · ${program.mode} · ${program.rows.duration}.`,
    provider: { "@id": ORGANIZATION_ID },
    areaServed: siteProfile.areaServed,
    audience: { "@type": "BusinessAudience", name: "Organizations and teams" },
    offers: {
      "@type": "Offer",
      availability: "https://schema.org/InStock",
      url: WHATSAPP_URL,
      seller: { "@id": ORGANIZATION_ID },
    },
  }));
}

export function faqSchema() {
  return {
    "@type": "FAQPage",
    "@id": `${SITE_URL}/#faq`,
    mainEntity: v2Faqs.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

export function breadcrumbSchema(trail: Array<{ name: string; path: string }>) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: `${SITE_URL}${crumb.path}`,
    })),
  };
}

export function homePageGraph() {
  return [
    organizationSchema(),
    websiteSchema(),
    ...courseSchemas(),
    ...serviceSchemas(),
    faqSchema(),
    breadcrumbSchema([{ name: "Home", path: "/" }]),
  ];
}

export function sprintPageGraph() {
  return [
    organizationSchema(),
    websiteSchema(),
    ...courseSchemas().filter((course) => course["@id"].endsWith("program-sprint")),
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Transformation Sprint", path: "/sprint" },
    ]),
  ];
}

export function trainerPageGraph() {
  return [
    organizationSchema(),
    websiteSchema(),
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/join-trainer#webpage`,
      url: `${SITE_URL}/join-trainer`,
      name: "Join Trainer Pool",
      description:
        "Pendaftaran trainer pool Ailene untuk membawakan program AI adoption training di organisasi klien.",
      inLanguage: "id-ID",
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": ORGANIZATION_ID },
    },
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Join Trainer Pool", path: "/join-trainer" },
    ]),
  ];
}

export function articlesIndexGraph() {
  return [
    organizationSchema(),
    websiteSchema(),
    {
      "@type": "CollectionPage",
      "@id": `${SITE_URL}/articles#webpage`,
      url: `${SITE_URL}/articles`,
      name: "Artikel Ailene",
      inLanguage: "id-ID",
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": ORGANIZATION_ID },
    },
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Artikel", path: "/articles" },
    ]),
  ];
}

export function articlePageGraph(article: {
  id: number;
  title: string;
  insight: string;
  image_url: string;
  keywords: string;
  slug_url: string;
  published_at: string;
  updated_at: string;
  author: { full_name: string };
  category: { name: string };
}) {
  const path = `/articles/${article.slug_url}/${article.id}`;
  return [
    organizationSchema(),
    websiteSchema(),
    {
      "@type": "BlogPosting",
      "@id": `${SITE_URL}${path}#article`,
      mainEntityOfPage: `${SITE_URL}${path}`,
      headline: article.title,
      description: article.insight,
      image: article.image_url,
      keywords: article.keywords,
      articleSection: article.category.name,
      datePublished: article.published_at,
      dateModified: article.updated_at,
      inLanguage: "id-ID",
      author: { "@type": "Person", name: article.author.full_name },
      publisher: { "@id": ORGANIZATION_ID },
      isPartOf: { "@id": WEBSITE_ID },
    },
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Artikel", path: "/articles" },
      { name: article.title, path },
    ]),
  ];
}

export function knowledgeIndexGraph() {
  return [
    organizationSchema(),
    websiteSchema(),
    {
      "@type": "CollectionPage",
      "@id": `${SITE_URL}/knowledge-center#webpage`,
      url: `${SITE_URL}/knowledge-center`,
      name: "Knowledge Center Ailene",
      description: "Kumpulan prompt AI dan file SKILL.md untuk Claude yang siap dipakai di pekerjaan.",
      inLanguage: "id-ID",
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": ORGANIZATION_ID },
    },
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Knowledge Center", path: "/knowledge-center" },
    ]),
  ];
}

export function knowledgeItemGraph(item: {
  title: string;
  summary: string;
  meta_description: string | null;
  slug: string;
  published_at: string | null;
  updated_at: string;
  division: { name: string };
  author: { full_name: string } | null;
}) {
  const path = `/knowledge-center/${item.slug}`;
  return [
    organizationSchema(),
    websiteSchema(),
    {
      "@type": "TechArticle",
      "@id": `${SITE_URL}${path}#article`,
      mainEntityOfPage: `${SITE_URL}${path}`,
      headline: item.title,
      description: item.meta_description || item.summary,
      articleSection: item.division.name,
      datePublished: item.published_at ?? item.updated_at,
      dateModified: item.updated_at,
      inLanguage: "id-ID",
      author: item.author
        ? { "@type": "Person", name: item.author.full_name }
        : { "@id": ORGANIZATION_ID },
      publisher: { "@id": ORGANIZATION_ID },
      isPartOf: { "@id": WEBSITE_ID },
    },
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Knowledge Center", path: "/knowledge-center" },
      { name: item.title, path },
    ]),
  ];
}
