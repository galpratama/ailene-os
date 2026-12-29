"use client";

import {
  V2_FORM_ANCHOR,
  V2_WRAP,
  v2NavLinks,
  v2Resources,
  v2Services,
  type V2Page,
} from "@/lib/biz-home-v2";
import { plusJakarta } from "@/lib/biz-fonts";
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

const focusClass =
  "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-v2-lime";
const linkClass = `inline-flex min-h-11 items-center py-1 text-[0.95rem] text-v2-on-forest transition-colors hover:text-v2-lime sm:min-h-9 ${focusClass}`;
const socialClass = `grid size-11 place-items-center text-v2-on-forest transition-colors hover:text-v2-lime ${focusClass}`;

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="mb-2 font-mono text-xs font-medium tracking-[0.06em] text-v2-caption-on-forest uppercase">
        {title}
      </h2>
      <ul>{children}</ul>
    </div>
  );
}

export default function FooterV2BIZ({ page }: { page: V2Page }) {
  return (
    <footer
      className={`${plusJakarta.variable} relative isolate overflow-hidden bg-linear-to-b from-v2-forest to-v2-forest-mid pt-14 font-jakarta text-v2-on-forest sm:pt-18`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-1 h-55 bg-linear-to-r from-v2-leaf to-v2-mint opacity-30 [mask:url(/biz/halftone.webp)_0_bottom/640px_220px_repeat-x]"
      />
      <div className={V2_WRAP}>
        <div className="grid gap-x-16 gap-y-12 pb-14 xl:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <a
              href={page === "home" ? "#top" : "/"}
              aria-label="Ailene for Business, beranda"
              className={`inline-flex items-end gap-2 ${focusClass}`}
            >
              <LogoAilene variant="dark" className="h-9 w-auto" />
              <span className="pb-0.5 text-sm leading-none font-semibold tracking-[-0.03em]">
                for Business
              </span>
            </a>
            <p
              lang="en"
              className="mt-6 text-[clamp(2.6rem,4.2vw,3.5rem)] leading-none font-extrabold tracking-[-0.05em]"
            >
              Make AI stick.
            </p>
            <p className="mt-4 max-w-[32ch] leading-normal text-v2-muted-on-forest">
              Dilatih pada pekerjaan nyata, diukur setiap kuartal.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <AppButton
                href={`${["articles", "knowledge", "join-trainer", "rapor"].includes(page) ? "/" : ""}#${V2_FORM_ANCHOR}`}
                variant="lime"
                size="cta"
                className="whitespace-nowrap"
                reloadDocument
                onClick={() => trackCTAClick({ placement: "footer_nav" })}
              >
                Jadwalkan konsultasi 20 menit
                <IconArrowUpRight size={18} aria-hidden="true" />
              </AppButton>
              <div className="flex">
                <a
                  href={INBOX_WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`WhatsApp Ailene for Business, ${BUSINESS_PHONE}`}
                  onClick={() => trackWhatsAppLead({ placement: "footer" })}
                  className={socialClass}
                >
                  <IconBrandWhatsapp size={24} aria-hidden="true" />
                </a>
                <a
                  href={BUSINESS_INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram @ailene.business"
                  className={socialClass}
                >
                  <IconBrandInstagram size={24} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
          <nav
            aria-label="Navigasi footer"
            className="grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-4 xl:grid-cols-[repeat(4,auto)] xl:gap-x-16"
          >
            <Column title="Layanan">
              {v2Services.map((service) => (
                <li key={service.name}>
                  <a href={service.href} className={linkClass}>
                    {service.name}
                  </a>
                </li>
              ))}
            </Column>
            <Column title="Solusi">
              {solutionLinkGroups[0].items.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className={linkClass}>
                    {item.name}
                  </a>
                </li>
              ))}
              <li>
                <a href="/specialist" className={linkClass}>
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
                    className={`${linkClass} aria-[current=page]:text-v2-lime`}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </Column>
            <Column title="Lainnya">
              {v2Resources.map((resource) => (
                <li key={resource.href}>
                  <a href={resource.href} className={linkClass}>
                    {resource.name}
                  </a>
                </li>
              ))}
            </Column>
          </nav>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-v2-on-forest/15 py-6 text-[0.84rem] text-v2-muted-on-forest">
          <span>© {new Date().getFullYear()} Ailene for Business</span>
          <span>Ailene dibaca &ldquo;Ai-lin&rdquo;</span>
          <span className="sm:ml-auto">WhatsApp {BUSINESS_PHONE}</span>
        </div>
      </div>
    </footer>
  );
}
