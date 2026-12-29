"use client";

import {
  preselectLeadForm,
  triggerMoments,
  V2_FORM_ANCHOR,
  type TriggerMoment,
} from "@/lib/biz-home-v2";
import { trackCTAClick, trackWhatsAppLead } from "@/lib/conversion";
import { siteProfile, WHATSAPP_URL } from "@/lib/site";
import { IconBrandWhatsapp } from "@tabler/icons-react";
import {
  ArrowRight,
  Calculator,
  Compass,
  KeyRound,
  Presentation,
  ShieldAlert,
  type LucideIcon,
} from "lucide-react";

const WHATSAPP_CONSULT = `${WHATSAPP_URL}?text=${encodeURIComponent("Halo Ailene, saya ingin konsultasi kesiapan AI.")}`;

const icons: Partial<Record<TriggerMoment, LucideIcon>> = {
  lisensi: KeyRound,
  board: Presentation,
  rkap: Calculator,
  start: Compass,
  pdp: ShieldAlert,
};

export default function HomeCloseBIZ() {
  return (
    <section className="band alt" aria-labelledby="close-h">
      <div className="wrap">
        <div className="end-head">
          <div className="sec-head">
            <h2 id="close-h">
              Apa yang paling mendorong Anda memikirkan AI saat ini?
            </h2>
            <p>
              Pilih yang paling mirip, lalu kita bahas 20 menit. Kalau cocok,
              lanjut sesi 90 menit bersama pimpinan: satu proses Anda kami
              bangun ulang dengan AI, langsung di depan Anda.
            </p>
          </div>
          <a
            className="end-whatsapp"
            href={WHATSAPP_CONSULT}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsAppLead({ placement: "final_cta" })}
          >
            <IconBrandWhatsapp size={20} aria-hidden="true" />
            <span>
              Lebih suka WhatsApp?{" "}
              <span className="whitespace-nowrap">{siteProfile.phone}</span>
            </span>
          </a>
        </div>
        <ul className="end-moments">
          {triggerMoments
            .filter((moment) => moment.prompt)
            .map(({ value, prompt, hint }) => {
              const Icon = icons[value];
              return (
                <li key={value}>
                  <a
                    href={`#${V2_FORM_ANCHOR}`}
                    onClick={() => {
                      trackCTAClick({ placement: "final_cta" });
                      preselectLeadForm({ moment: value });
                    }}
                  >
                    {Icon && (
                      <i aria-hidden="true">
                        <Icon size={22} strokeWidth={1.75} />
                      </i>
                    )}
                    <b>{prompt}</b>
                    <span>{hint}</span>
                    <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
                  </a>
                </li>
              );
            })}
        </ul>
      </div>
    </section>
  );
}
