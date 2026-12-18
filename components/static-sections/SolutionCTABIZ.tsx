"use client";

import AppButton from "@/components/buttons/AppButton";
import { pushGTMEvent } from "@/lib/gtm";
import { WHATSAPP_URL } from "@/lib/site";

export default function SolutionCTABIZ({
  title,
  body,
  ctaId,
}: {
  title: string;
  body: string;
  ctaId: string;
}) {
  const track = (suffix: string) =>
    pushGTMEvent("cta_click", {
      cta_id: `${ctaId}_${suffix}`,
      page_path: window.location.pathname,
    });
  return (
    <section className="band tight" aria-labelledby="cta-h">
      <div className="wrap">
        <div className="cta">
          <div>
            <h2 id="cta-h">{title}</h2>
            <p>{body}</p>
          </div>
          <div>
            <div className="btns">
              <AppButton
                href="#konsultasi"
                variant="lime"
                size="cta"
                className="btn lime"
                trackPlacement="final_cta"
                onClick={() => track("konsultasi")}
              >
                Jadwalkan konsultasi 20 menit
              </AppButton>
              <AppButton
                href={`${WHATSAPP_URL}?text=${encodeURIComponent("Halo Ailene, saya ingin jadwalkan konsultasi 20 menit.")}`}
                variant="outlineDark"
                size="cta"
                className="btn line-light"
                trackPlacement="final_cta"
                onClick={() => track("whatsapp")}
              >
                Tanya lewat WhatsApp
              </AppButton>
            </div>
            <p className="note">
              Gratis, tanpa kewajiban. Anda menerima AI Vision Board: ringkasan
              satu halaman kondisi AI perusahaan Anda.
            </p>
            <p className="note">
              Belajar AI untuk diri sendiri?{" "}
              <a
                href="https://www.ailene.id/kenapa-harus-sekarang?src=biz"
                onClick={() => track("personal")}
              >
                Mulai gratis di ailene.id
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
