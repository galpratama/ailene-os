import VisionBoardBIZ from "@/components/elements/VisionBoardBIZ";
import ConsultationFormBIZ from "@/components/forms/ConsultationFormBIZ";
import QueryProvider from "@/contexts/QueryProvider";
import { V2_FORM_ANCHOR, V2_FORM_FIELDS_ANCHOR, V2_H2, V2_SECTION, V2_WRAP } from "@/lib/biz-home-v2";

// Bar widths follow the minutes, so the agenda reads as one 20-minute line.
const agenda = [
  { minutes: 5, title: "Kondisi sekarang", bar: "bg-v2-leaf" },
  { minutes: 10, title: "Pilih satu proses", bar: "bg-v2-green" },
  { minutes: 5, title: "Langkah berikutnya", bar: "bg-v2-leaf" },
];

export default function LeadFormV2BIZ() {
  return (
    <section id={V2_FORM_ANCHOR} aria-labelledby="v2-book" className={`${V2_SECTION} bg-v2-paper-2`}>
      <div className={V2_WRAP}>
        <div className="grid gap-2 rounded-2xl border border-v2-rule bg-white p-2 shadow-[0_24px_48px_-32px_rgb(10_32_22/0.35)] min-[960px]:grid-cols-[5fr_7fr]">
          <div className="relative isolate flex flex-col gap-10 overflow-hidden rounded-lg bg-v2-green-soft p-6 sm:p-10">
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 hidden h-55 bg-linear-to-r from-v2-leaf to-v2-green opacity-45 min-[960px]:block [mask:url(/biz/halftone.webp)_0_bottom/640px_220px_repeat-x]" />
            <div>
              <h2 id="v2-book" className={V2_H2}>Konsultasi kesiapan AI, 20 menit.</h2>
              <p className="mt-4 text-lg text-v2-ink-2">Gratis, lewat video call atau WhatsApp.</p>
            </div>
            <ol aria-label="Isi konsultasi" className="grid grid-cols-[5fr_10fr_5fr] gap-1.5 text-sm leading-snug">
              {agenda.map(({ minutes, title, bar }) => (
                <li key={title}>
                  <span aria-hidden="true" className={`mb-3 block h-2 rounded-full ${bar}`} />
                  <b className="block text-v2-ink">{minutes} menit</b>
                  <span className="text-v2-ink-2">{title}</span>
                </li>
              ))}
            </ol>
            <div className="mt-auto hidden min-[960px]:block">
              <p className="mb-4 font-bold">Yang Anda bawa pulang<span className="sr-only">: AI Vision Board, ringkasan satu halaman</span></p>
              <VisionBoardBIZ />
            </div>
          </div>
          <div id={V2_FORM_FIELDS_ANCHOR} className="min-w-0 scroll-mt-24 px-4 py-6 text-v2-ink sm:p-10">
            <QueryProvider><ConsultationFormBIZ /></QueryProvider>
          </div>
        </div>
      </div>
    </section>
  );
}
