import type { KnowledgeDivisionData, KnowledgeItemListItem, KnowledgeItemType } from "@/apis/knowledge";
import AppButton from "@/components/buttons/AppButton";
import KnowledgeCardBIZ from "@/components/elements/KnowledgeCardBIZ";
import HeroGlowV2BIZ from "@/components/heroes/HeroGlowV2BIZ";
import PageMargin from "@/components/layouts/PageMargin";
import FooterHomeBIZ from "@/components/navigations/FooterHomeBIZ";
import HeaderV2BIZ from "@/components/navigations/HeaderV2BIZ";
import { articlePath } from "@/lib/article";
import { KNOWLEDGE_TYPE_LABELS } from "@/lib/knowledge";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";

type Filters = { type: KnowledgeItemType | null; division: string | null };

// Guides that explain prompts and skills; the hub targets collection queries and links out for the how-to.
const GUIDES = [
  { id: 481, slug: "claude-skills-untuk-kerja-kantor-5-skill-yang-layak-dibuat", title: "Claude Skills untuk kerja kantor: 5 skill yang layak dibuat" },
  { id: 550, slug: "cara-membuat-claude-skills-6-langkah-dari-ide-ke-skill-md", title: "Cara membuat Claude Skills: 6 langkah dari ide ke SKILL.md" },
  { id: 471, slug: "10-website-kumpulan-prompt-ai-siap-pakai-untuk-kerja-sehari-hari", title: "10 website kumpulan prompt AI siap pakai untuk kerja sehari-hari" },
];

function pageHref(page: number, filters: Filters) {
  const params = new URLSearchParams();
  if (filters.type) params.set("type", filters.type);
  if (filters.division) params.set("division", filters.division);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/knowledge-center?${query}` : "/knowledge-center";
}

function FilterChip({ href, label, isActive }: { href: string; label: string; isActive: boolean }) {
  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biz-forest ${isActive ? "border-biz-forest bg-biz-forest text-white" : "border-biz-line bg-white text-biz-copy hover:border-biz-forest-light hover:text-biz-forest"}`}
    >
      {label}
    </Link>
  );
}

export default function KnowledgeCenterPageBIZ({
  items,
  divisions,
  filters,
  page,
  totalPages,
}: {
  items: KnowledgeItemListItem[];
  divisions: KnowledgeDivisionData[];
  filters: Filters;
  page: number;
  totalPages: number;
}) {
  const types: (KnowledgeItemType | null)[] = [null, "prompt", "skill"];
  const isFiltered = Boolean(filters.type || filters.division);

  return (
    <div className="min-h-screen bg-biz-paper text-biz-ink">
      <HeaderV2BIZ page="knowledge" />
      <main>
        <section className="relative isolate overflow-hidden bg-biz-paper-end py-16 sm:py-22">
          <HeroGlowV2BIZ />
          <PageMargin className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:items-end lg:gap-16">
            <div>
              <p className="text-sm font-medium text-biz-forest-light">Wawasan / Knowledge Center</p>
              <h1 className="mt-4 max-w-190 text-[clamp(2.8rem,5.8vw,5.25rem)] leading-[0.94] font-medium tracking-[-0.065em] text-balance text-biz-forest">
                Prompt dan skill AI siap pakai untuk kerja.
              </h1>
            </div>
            <p className="max-w-125 text-base leading-[1.7] text-biz-copy sm:text-lg">
              Kumpulan prompt AI dan file SKILL.md untuk Claude dalam bahasa Indonesia. Salin atau unduh, lalu pakai langsung untuk pekerjaan tim HR, Marketing, dan Sales.
            </p>
          </PageMargin>
        </section>

        <section aria-labelledby="knowledge-list-title" className="bg-biz-paper py-12 sm:py-18">
          <PageMargin>
            <div className="flex flex-col gap-5 border-b border-biz-line pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-medium text-biz-forest-light">Jelajahi koleksi</p>
                <h2 id="knowledge-list-title" className="mt-2 text-[clamp(1.9rem,3.5vw,2.8rem)] leading-tight font-medium tracking-[-0.05em] text-biz-forest">
                  {isFiltered ? "Hasil filter" : "Semua prompt dan skill"}
                </h2>
              </div>
              {totalPages > 1 && <p className="text-sm text-biz-muted">Halaman {page} dari {totalPages}</p>}
            </div>

            <nav aria-label="Filter tipe" className="mt-6 flex flex-wrap gap-2">
              {types.map((type) => (
                <FilterChip
                  key={type ?? "all"}
                  href={pageHref(1, { ...filters, type })}
                  label={type ? KNOWLEDGE_TYPE_LABELS[type] : "Semua tipe"}
                  isActive={filters.type === type}
                />
              ))}
            </nav>
            {divisions.length > 0 && (
              <nav aria-label="Filter divisi" className="mt-3 flex flex-wrap gap-2">
                <FilterChip href={pageHref(1, { ...filters, division: null })} label="Semua divisi" isActive={filters.division === null} />
                {divisions.map((division) => (
                  <FilterChip
                    key={division.id}
                    href={pageHref(1, { ...filters, division: division.slug })}
                    label={division.name}
                    isActive={filters.division === division.slug}
                  />
                ))}
              </nav>
            )}

            {items.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-biz-line bg-white px-6 py-16 text-center">
                <h3 className="text-2xl font-medium text-biz-forest">{isFiltered ? "Belum ada item untuk filter ini." : "Belum ada prompt atau skill yang terbit."}</h3>
                <p className="mt-2 text-biz-copy">{isFiltered ? "Coba hapus filter untuk melihat koleksi lainnya." : "Koleksi baru akan muncul di sini setelah terbit."}</p>
                {isFiltered && <AppButton href="/knowledge-center" variant="forest" size="cta" className="mt-6">Lihat semua</AppButton>}
              </div>
            ) : (
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                {items.map((item) => <KnowledgeCardBIZ key={item.id} item={item} />)}
              </div>
            )}

            {totalPages > 1 && (
              <nav aria-label="Halaman knowledge center" className="mt-12 flex flex-wrap items-center justify-center gap-3">
                {page > 1 && (
                  <AppButton variant="white" size="cta" href={pageHref(page - 1, filters)}>
                    <ArrowLeft size={17} aria-hidden="true" /> Sebelumnya
                  </AppButton>
                )}
                <span className="px-2 text-sm text-biz-muted">{page} / {totalPages}</span>
                {page < totalPages && (
                  <AppButton variant="forest" size="cta" href={pageHref(page + 1, filters)}>
                    Berikutnya <ArrowRight size={17} aria-hidden="true" />
                  </AppButton>
                )}
              </nav>
            )}
          </PageMargin>
        </section>

        <section aria-labelledby="knowledge-guides-title" className="bg-white py-14 sm:py-20">
          <PageMargin className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
            <div>
              <p className="text-sm font-medium text-biz-forest-light">Baru mulai?</p>
              <h2 id="knowledge-guides-title" className="mt-2 text-[clamp(1.9rem,3.5vw,2.8rem)] leading-tight font-medium tracking-[-0.05em] text-biz-forest">
                Pelajari dulu cara kerjanya.
              </h2>
              <p className="mt-4 max-w-110 text-base leading-[1.7] text-biz-copy">
                Skill adalah file instruksi yang dibaca Claude setiap kali permintaanmu cocok, jadi kamu tidak perlu menulis ulang prompt panjang. Panduan berikut menjelaskan cara memakainya dan membuat skill sendiri.
              </p>
            </div>
            <ul className="divide-y divide-biz-line border-y border-biz-line">
              {GUIDES.map((guide) => (
                <li key={guide.id}>
                  <Link
                    href={articlePath(guide.slug, guide.id)}
                    className="group flex min-h-16 items-center justify-between gap-4 py-4 text-lg leading-snug font-medium tracking-[-0.03em] text-biz-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biz-forest"
                  >
                    {guide.title}
                    <ArrowUpRight size={20} aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </PageMargin>
        </section>
      </main>
      <FooterHomeBIZ isHome={false} />
    </div>
  );
}
