"use client";

import AppButton from "@/components/buttons/AppButton";
import { createInboundLead } from "@/lib/actions";
import { leadWhatsAppText } from "@/lib/lead-whatsapp";
import { leadWhatsAppUrl, useLeadWhatsAppRedirect } from "@/hooks/useLeadWhatsAppRedirect";
import { trackFormLead, trackWhatsAppLead } from "@/lib/conversion";
import InboundLeadFieldsBIZ, {
  toInboundLeadPayload,
} from "@/components/forms/InboundLeadFieldsBIZ";
import { Check } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import PageMargin from "@/components/layouts/PageMargin";
import { V2_FORM_ANCHOR } from "@/lib/biz-home-v2";
import { WHATSAPP_URL } from "@/lib/site";

type SubmitState = "idle" | "sending" | "sent" | "duplicate" | "randomText" | "error";

export default function LeadFormHomeBIZ() {
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const submissionId = useRef<string | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  useLeadWhatsAppRedirect(whatsappUrl);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitState === "sending") return;
    submissionId.current ??= crypto.randomUUID();
    const payload = toInboundLeadPayload(event.currentTarget, submissionId.current);

    setSubmitState("sending");
    const result = await createInboundLead(payload);

    if (result.success) {
      trackFormLead({ placement: "lead_form" });
      setWhatsappUrl(leadWhatsAppUrl(leadWhatsAppText(payload, payload.note ? `Kebutuhan: ${payload.note}` : null)));
      setSubmitState("sent");
      return;
    }
    setSubmitState(result.duplicateCompany ? "duplicate" : result.randomText ? "randomText" : "error");
  };

  return (
    <section id="contact" className="relative bg-biz-paper py-18 sm:py-28">
      <span id={V2_FORM_ANCHOR} aria-hidden="true" className="absolute top-0" />
      <PageMargin className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="biz-topic-label">Start a conversation</p>
          <h2 className="mt-3.5 max-w-140 text-[36px] leading-[1.02] font-medium tracking-[-0.06em] lg:text-[44px]">
            Tim Anda sudah punya kebutuhan. Kita bantu membuat langkah
            berikutnya jelas.
          </h2>
          <p className="mt-5 max-w-140 text-[15px] leading-[1.65] text-biz-muted">
            Ceritakan sedikit konteks tim, fungsi yang ingin dibantu, atau
            workflow yang ingin dicoba. Percakapan awal dimulai dari kebutuhan
            Anda.
          </p>
        </div>

        <div className="rounded-xl border border-biz-forest/12 bg-white p-5 shadow-[0_18px_50px_rgba(6,35,25,0.08)] sm:p-7">
          {submitState === "sent" ? (
            <div className="grid gap-3 py-6 text-center">
              <span className="mx-auto grid size-11 place-items-center rounded-full bg-biz-lime text-biz-forest">
                <Check size={20} strokeWidth={2.5} />
              </span>
              <h3 className="text-3xl font-medium tracking-[-0.05em] text-biz-forest">
                Terima kasih — kebutuhan Anda sudah masuk.
              </h3>
              <p className="text-[15px] leading-[1.65] text-biz-muted">
                Kami membuka WhatsApp Ailene dengan pesan berisi data Anda.
                Tinggal tekan kirim, tim kami membalas di sana.
              </p>
              {whatsappUrl && (
                <AppButton href={whatsappUrl} target="_self" variant="bare" size="bare" className="text-sm font-semibold text-biz-forest underline">
                  Belum terbuka? Buka WhatsApp
                </AppButton>
              )}
            </div>
          ) : (
            <>
              <p className="text-[12px] font-medium tracking-[0.08em] text-biz-forest-light uppercase">
                Form kebutuhan tim
              </p>
              <h3 className="mt-2 text-3xl font-medium tracking-[-0.05em] text-biz-forest">
                Bagikan konteks singkat.
              </h3>
              <form onSubmit={handleSubmit} className="mt-6">
                <InboundLeadFieldsBIZ />
                <AppButton
                  type="submit"
                  variant="lime"
                  size="cta"
                  disabled={submitState === "sending"}
                  className="mt-5"
                >
                  {submitState === "sending"
                    ? "Mengirim..."
                    : "Kirim kebutuhan"}
                </AppButton>
                {submitState === "duplicate" && (
                  <p className="mt-3 text-xs text-biz-muted">
                    Data Anda sudah pernah kami terima. Tim kami akan
                    menindaklanjuti lewat kontak yang sudah ada.
                  </p>
                )}
                {submitState === "randomText" && (
                  <p role="alert" className="mt-3 text-xs font-semibold text-biz-forest">
                    Nama, perusahaan, atau posisi terbaca seperti teks acak. Tulis sesuai aslinya, lalu kirim ulang.
                  </p>
                )}
                {submitState === "error" && (
                  <p className="mt-3 text-xs text-biz-muted">
                    Pengiriman belum berhasil. Coba lagi sebentar lagi, atau{" "}
                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() =>
                        trackWhatsAppLead({ placement: "lead_form" })
                      }
                      className="font-semibold text-biz-forest underline"
                    >
                      hubungi kami di WhatsApp
                    </a>
                    .
                  </p>
                )}
              </form>
            </>
          )}
        </div>
      </PageMargin>
    </section>
  );
}
