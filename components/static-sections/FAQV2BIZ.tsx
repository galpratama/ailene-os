import ConsultButtonV2BIZ from "@/components/buttons/ConsultButtonV2BIZ";
import { V2_BODY, V2_H2, V2_SECTION, V2_WRAP } from "@/lib/biz-home-v2";
import { v2Faqs } from "@/lib/biz-programs-v2";
import { IconPlus } from "@tabler/icons-react";

// Eight buyer questions, shared by / and /sprint. Native <details> keeps every answer in the HTML for crawlers.
export default function FAQV2BIZ() {
  return (
    <section id="faq" aria-labelledby="v2-faq" className={`${V2_SECTION} border-t border-v2-rule bg-v2-paper`}>
      <div className={`${V2_WRAP} grid items-start gap-[clamp(32px,5vw,72px)] min-[960px]:grid-cols-[4fr_7fr]`}>
        <div className="min-[960px]:sticky min-[960px]:top-28">
          <p className="mb-4 text-sm font-bold text-v2-green">Pertanyaan pembeli</p>
          <h2 id="v2-faq" className={V2_H2}>
            Yang biasa ditanyakan sebelum mulai.
          </h2>
          <p className={`${V2_BODY} mt-5`}>Pertanyaan Anda belum terjawab? Kita bahas langsung dengan konteks perusahaan Anda.</p>
          <ConsultButtonV2BIZ preselect={{}} placement="faq" className="mt-7" />
        </div>
        <div className="border-t border-v2-rule">
          {v2Faqs.map((faq, index) => (
            <details key={faq.question} name="v2-faq" open={index === 0} className="group border-b border-v2-rule">
              <summary className="flex min-h-16 cursor-pointer list-none items-start gap-4 py-5 hover:[&_h3]:text-v2-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-v2-green [&::-webkit-details-marker]:hidden">
                <span className="w-7 flex-none pt-0.5 text-sm font-bold text-v2-green tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="flex-1 text-[1.12rem] transition-colors duration-150 leading-snug font-bold tracking-[-0.015em] sm:text-[1.2rem]">{faq.question}</h3>
                <IconPlus
                  size={20}
                  stroke={2.2}
                  aria-hidden="true"
                  className="mt-1 flex-none text-v2-ink-3 transition-transform duration-200 ease-out-strong group-open:rotate-45 motion-reduce:transition-none"
                />
              </summary>
              <p className="v2-faq-answer pr-9 pb-6 pl-11 text-v2-ink-2">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
