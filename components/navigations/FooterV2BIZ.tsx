"use client";

import {
  V2_FORM_ANCHOR,
  V2_WRAP,
  v2NavLinks,
  v2Resources,
  v2Services,
  type V2Page,
} from "@/lib/biz-home-v2";
import { trackCTAClick, trackWhatsAppLead } from "@/lib/conversion";
import {
  BUSINESS_INSTAGRAM_URL,
  BUSINESS_PHONE,
  INBOX_WHATSAPP_URL,
} from "@/lib/site";
import { solutionLinkGroups } from "@/lib/biz-solution-links";
import {
  IconArrowUpRight,
  IconBrandInstagram,
  IconBrandWhatsapp,
} from "@tabler/icons-react";
import AppButton from "@/components/buttons/AppButton";
import { LogoAilene } from "@/components/svg/LogoAilene";
import type { ReactNode } from "react";

const linkClass =
  "inline-flex min-h-11 items-center gap-2 rounded-sm py-1 text-sm transition-colors hover:text-v2-green hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-v2-green";
const navLinkClass = `${linkClass} sm:min-h-8`;

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="mb-2 font-jakarta text-xs font-extrabold tracking-[0.12em] text-v2-ink-3 uppercase">
        {title}
      </h2>
      <ul>{children}</ul>
    </div>
  );
}

export default function FooterV2BIZ({ page }: { page: V2Page }) {
  return (
    <footer className="border-t border-v2-footer-rule bg-v2-footer pt-12 pb-7 text-[0.95rem] text-v2-ink-2 sm:pt-16">
      <div className={V2_WRAP}>
        <div className="grid items-start gap-9 border-b border-v2-footer-rule pb-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:pb-12">
          <div>
            <a
              href={page === "home" ? "#top" : "/"}
              aria-label="Ailene for Business, beranda"
              className="inline-flex items-end gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-v2-green"
            >
              <LogoAilene className="h-9 w-auto text-v2-forest" />
              <span className="pb-0.5 text-sm leading-none font-semibold tracking-[-0.03em] text-v2-forest">
                for Business
              </span>
            </a>
            <p className="mt-6 font-jakarta text-[clamp(2.5rem,4.5vw,4rem)] leading-[1.08] font-extrabold tracking-[-0.05em] text-v2-ink">
              Make AI{" "}
              <span className="relative inline-block">
                stick.
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 left-0 h-1.5 w-full -rotate-2 rounded-full bg-v2-green/35"
                />
              </span>
            </p>
            <p className="mt-5 max-w-[43ch] text-sm leading-relaxed sm:text-base">
              Mitra transformasi AI untuk perusahaan Indonesia. Dilatih pada
              pekerjaan nyata, diukur setiap kuartal.
            </p>
          </div>
          <div className="rounded-2xl border border-v2-footer-rule bg-v2-paper/45 p-6 sm:p-7">
            <p className="text-xs font-bold tracking-[0.12em] text-v2-ink-3 uppercase">
              Mulai percakapan
            </p>
            <h2 className="mt-3 max-w-[24ch] text-2xl leading-tight font-extrabold tracking-[-0.03em] text-v2-ink">
              Langkah berikutnya untuk AI di tim Anda.
            </h2>
            <AppButton
              href={`${page === "articles" || page === "join-trainer" || page === "rapor" ? "/" : ""}#${V2_FORM_ANCHOR}`}
              variant={page === "rapor" ? "black" : "forestV2"}
              size="cta"
              reloadDocument
              onClick={() => trackCTAClick({ placement: "footer_nav" })}
              className="mt-5 w-full sm:w-auto"
            >
              Jadwalkan konsultasi 20 menit
              <IconArrowUpRight size={18} aria-hidden="true" />
            </AppButton>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1 border-t border-v2-footer-rule pt-3">
              <a
                href={INBOX_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppLead({ placement: "footer" })}
                className={linkClass}
              >
                <IconBrandWhatsapp size={19} className="shrink-0 text-v2-green" aria-hidden="true" />
                {BUSINESS_PHONE}
              </a>
              <a
                href={BUSINESS_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                <IconBrandInstagram size={19} className="shrink-0 text-v2-green" aria-hidden="true" />
                @ailene.business
                <IconArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
        <nav aria-label="Navigasi footer" className="grid max-w-260 grid-cols-2 gap-x-6 gap-y-5 py-6 sm:grid-cols-[0.7fr_1.4fr_1fr_0.7fr] sm:gap-6">
          <Column title="Layanan">
            {v2Services.map((service) => (
              <li key={service.name}>
                <a href={service.href} className={navLinkClass}>
                  {service.name}
                </a>
              </li>
            ))}
          </Column>
          <Column title="Solusi">
            {solutionLinkGroups[0].items.map((item) => (
              <li key={item.href}>
                <a href={item.href} className={navLinkClass}>
                  {item.name}
                </a>
              </li>
            ))}
            <li>
              <a href="/specialist" className={navLinkClass}>
                Semua divisi
              </a>
            </li>
          </Column>
          <Column title="Ailene">
            {v2NavLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={
                    link.page && link.page === page ? "page" : undefined
                  }
                  className={navLinkClass}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </Column>
          <Column title="Lainnya">
            {v2Resources.map((resource) => (
              <li key={resource.href}>
                <a href={resource.href} className={navLinkClass}>
                  {resource.name}
                </a>
              </li>
            ))}
          </Column>
        </nav>
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-3 border-t border-v2-footer-rule pt-5 text-xs text-v2-ink-3">
          <span>© {new Date().getFullYear()} Ailene for Business</span>
          <span>Ailene dibaca &ldquo;Ai-lin&rdquo;.</span>
        </div>
      </div>
    </footer>
  );
}
