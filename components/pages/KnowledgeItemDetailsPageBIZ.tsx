import type { KnowledgeItemData, KnowledgeItemListItem } from "@/apis/knowledge";
import AppButton from "@/components/buttons/AppButton";
import KnowledgeCardBIZ from "@/components/elements/KnowledgeCardBIZ";
import KnowledgeFileActionsBIZ from "@/components/elements/KnowledgeFileActionsBIZ";
import SimpleMarkdownBIZ from "@/components/elements/SimpleMarkdownBIZ";
import HeroGlowV2BIZ from "@/components/heroes/HeroGlowV2BIZ";
import PageMargin from "@/components/layouts/PageMargin";
import FooterHomeBIZ from "@/components/navigations/FooterHomeBIZ";
import HeaderV2BIZ from "@/components/navigations/HeaderV2BIZ";
import { articlePath, formatArticleDate } from "@/lib/article";
import { KNOWLEDGE_TYPE_LABELS, knowledgeFileName } from "@/lib/knowledge";
import { ARTICLE_WHATSAPP_URL } from "@/lib/site";
import { IconBrandWhatsapp } from "@tabler/icons-react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12 border-t border-biz-line pt-8">
      <h2 className="text-[clamp(1.5rem,2.6vw,2rem)] leading-tight font-medium tracking-[-0.045em] text-biz-forest">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default function KnowledgeItemDetailsPageBIZ({ item, related }: { item: KnowledgeItemData; related: KnowledgeItemListItem[] }) {
  const isSkill = item.type === "skill";
  const fileName = knowledgeFileName(item);

  return (
    <div className="min-h-screen bg-biz-paper text-biz-ink">
      <HeaderV2BIZ page="knowledge" />
      <main>
        <section className="relative isolate overflow-hidden bg-biz-paper-end pt-7 pb-12 sm:pt-10 sm:pb-16">
          <HeroGlowV2BIZ />
          <PageMargin>
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-biz-muted">
              <Link href="/" className="hover:text-biz-forest">Beranda</Link>
              <span aria-hidden="true">/</span>
              <Link href="/knowledge-center" className="hover:text-biz-forest">Knowledge Center</Link>
              <span aria-hidden="true">/</span>
              <span className="text-biz-forest">{item.division.name}</span>
            </nav>

            <div className="mt-10 max-w-225">
              <div className="flex flex-wrap gap-2">
                <Link href={`/knowledge-center?type=${item.type}`} className="inline-flex min-h-9 items-center rounded-full border border-biz-forest bg-biz-forest px-3 text-xs font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biz-forest">
                  {KNOWLEDGE_TYPE_LABELS[item.type]}
                </Link>
                <Link href={`/knowledge-center?division=${item.division.slug}`} className="inline-flex min-h-9 items-center rounded-full border border-biz-line bg-white px-3 text-xs font-semibold text-biz-forest-light transition-colors hover:border-biz-forest-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biz-forest">
                  {item.division.name}
                </Link>
              </div>
              <h1 className="mt-5 text-[clamp(1.875rem,3.5vw,3rem)] leading-[1.12] font-medium tracking-[-0.045em] text-balance text-biz-forest">
                {item.title}
              </h1>
              <p className="mt-6 max-w-180 text-base leading-[1.7] text-biz-copy sm:text-lg">{item.summary}</p>
              {item.published_at && (
                <p className="mt-8 border-t border-biz-line pt-5 text-sm text-biz-muted">
                  {item.author && <><span className="font-medium text-biz-forest">{item.author.full_name}</span> <span aria-hidden="true">·</span> </>}
                  Terbit <time dateTime={item.published_at}>{formatArticleDate(item.published_at, { locale: "id-ID" })}</time>
                </p>
              )}
            </div>
          </PageMargin>
        </section>

        <section className="bg-white py-12 sm:py-18">
          <PageMargin className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-16">
            <article className="min-w-0 max-w-190">
              <section>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <h2 className="text-[clamp(1.5rem,2.6vw,2rem)] leading-tight font-medium tracking-[-0.045em] text-biz-forest">
                    {isSkill ? `Isi ${fileName}` : "Isi prompt"}
                  </h2>
                  <KnowledgeFileActionsBIZ content={item.content} fileName={fileName} slug={item.slug} type={item.type} />
                </div>
                <pre className="mt-5 max-h-140 overflow-auto rounded-2xl border border-biz-line bg-biz-panel p-5 font-mono text-[13px] leading-[1.7] break-words whitespace-pre-wrap text-biz-ink sm:p-6">
                  {item.content}
                </pre>
              </section>

              {item.variables.length > 0 && (
                <DetailSection title="Bagian yang perlu diganti">
                  <dl className="divide-y divide-biz-line border-y border-biz-line">
                    {item.variables.map((variable) => (
                      <div key={variable.name} className="grid gap-1 py-3 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-4">
                        <dt><code className="rounded bg-biz-panel-soft px-1.5 py-0.5 text-sm text-biz-forest">{`{${variable.name}}`}</code></dt>
                        <dd className="text-base leading-[1.7] text-biz-copy">{variable.description}</dd>
                      </div>
                    ))}
                  </dl>
                </DetailSection>
              )}
              {item.example_output && (
                <DetailSection title="Contoh hasil">
                  <SimpleMarkdownBIZ content={item.example_output} />
                </DetailSection>
              )}
              {item.install_guide && (
                <DetailSection title="Cara pasang">
                  <SimpleMarkdownBIZ content={item.install_guide} />
                </DetailSection>
              )}
              {item.usage_example && (
                <DetailSection title="Contoh pemakaian">
                  <SimpleMarkdownBIZ content={item.usage_example} />
                </DetailSection>
              )}
            </article>

            <aside className="lg:sticky lg:top-24">
              {item.related_articles.length > 0 && (
                <nav aria-label="Panduan terkait" className="border-t border-biz-line pt-5">
                  <h2 className="text-xs font-semibold tracking-[0.14em] text-biz-forest-light uppercase">Panduan terkait</h2>
                  <ul className="mt-4 space-y-3">
                    {item.related_articles.map((article) => (
                      <li key={article.id}>
                        <Link href={articlePath(article.slug_url, article.id)} className="group flex items-start gap-2 text-sm leading-snug text-biz-copy hover:text-biz-forest focus-visible:outline-2 focus-visible:outline-biz-forest">
                          <span>{article.title}</span>
                          <ArrowUpRight size={15} aria-hidden="true" className="mt-0.5 shrink-0" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
              <div className="mt-8 rounded-2xl bg-biz-forest p-6 text-white">
                <p className="text-xl leading-snug font-medium tracking-[-0.035em]">Mau tim Anda bisa membuat skill sendiri?</p>
                <p className="mt-3 text-sm leading-[1.7] text-white/75">Ailene melatih tim memakai AI di pekerjaan nyata, dari prompt sampai skill dan otomasi.</p>
                <AppButton variant="lime" size="cta" href={ARTICLE_WHATSAPP_URL} ctaId="knowledge_consult" className="mt-5 w-full justify-center">
                  <IconBrandWhatsapp size={17} aria-hidden="true" /> Konsultasi gratis
                </AppButton>
              </div>
            </aside>
          </PageMargin>
        </section>

        {related.length > 0 && (
          <section className="bg-biz-paper py-14 sm:py-20">
            <PageMargin>
              <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-biz-forest-light">Divisi {item.division.name}</p>
                  <h2 className="mt-2 text-[clamp(2rem,4vw,3rem)] leading-tight font-medium tracking-[-0.05em] text-biz-forest">Prompt dan skill lainnya</h2>
                </div>
                <Link href="/knowledge-center" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-biz-forest underline decoration-biz-lime decoration-2 underline-offset-4 hover:decoration-biz-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biz-forest">
                  Semua koleksi <ArrowUpRight size={17} aria-hidden="true" />
                </Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                {related.map((other) => <KnowledgeCardBIZ key={other.id} item={other} />)}
              </div>
            </PageMargin>
          </section>
        )}
        <div className="bg-biz-paper py-6 text-center">
          <Link href="/knowledge-center" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-biz-forest hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biz-forest">
            <ArrowLeft size={17} aria-hidden="true" /> Kembali ke Knowledge Center
          </Link>
        </div>
      </main>
      <FooterHomeBIZ isHome={false} />
    </div>
  );
}
