import ConsultationFormBIZ from "@/components/forms/ConsultationFormBIZ";
import QueryProvider from "@/contexts/QueryProvider";
import { V2_FORM_ANCHOR, V2_FORM_FIELDS_ANCHOR, V2_H2, V2_LEAD, V2_SECTION, V2_WRAP } from "@/lib/biz-home-v2";

const agenda = [
  ["5 mnt", "Kondisi sekarang", "Alat AI yang sudah dibeli, siapa yang memakai, dan apa yang ditanyakan Direksi."],
  ["10 mnt", "Satu proses paling layak", "Kami tunjukkan di mana AI paling cepat memberi hasil untuk tim Anda."],
  ["5 mnt", "Langkah berikutnya", "Jika cocok: sesi 90 menit membangun ulang proses itu dengan AI, langsung di depan tim pimpinan Anda."],
];

export default function LeadFormV2BIZ() {
  return (
    <section id={V2_FORM_ANCHOR} aria-labelledby="v2-book" className={`${V2_SECTION} bg-v2-paper-2`}>
      <div className={`${V2_WRAP} grid items-start gap-[clamp(32px,5vw,72px)] min-[960px]:grid-cols-[5fr_7fr]`}>
        <div>
          <h2 id="v2-book" className={V2_H2}>Konsultasi kesiapan AI, 20 menit.</h2>
          <p className={`${V2_LEAD} mt-5`}>Gratis, tanpa kewajiban. Dipandu AI Adoption Consultant kami lewat panggilan video atau WhatsApp.</p>
          <ol aria-label="Isi konsultasi" className="mt-7 border-t border-v2-rule">
            {agenda.map(([time, title, body]) => (
              <li key={title} className="grid grid-cols-[64px_1fr] gap-3.5 border-b border-v2-rule py-4">
                <span className="font-extrabold tabular-nums">{time}</span>
                <span className="text-v2-ink-2"><b className="block text-v2-ink">{title}</b>{body}</span>
              </li>
            ))}
          </ol>
          <p className="mt-5.5 text-sm text-v2-ink-2">
            Setelah konsultasi, Anda menerima AI Vision Board: ringkasan satu halaman berisi kondisi AI perusahaan Anda dan langkah pertama yang disarankan.
          </p>
        </div>
        <div id={V2_FORM_FIELDS_ANCHOR} className="min-w-0 scroll-mt-24 rounded-2xl border border-v2-rule bg-white p-5.5 text-v2-ink shadow-[0_24px_48px_-28px_rgb(10_32_22/0.45),0_2px_6px_-2px_rgb(10_32_22/0.12)] sm:p-9">
          <QueryProvider><ConsultationFormBIZ /></QueryProvider>
        </div>
      </div>
    </section>
  );
}
