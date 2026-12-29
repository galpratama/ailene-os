import ConsultButtonV2BIZ from "@/components/buttons/ConsultButtonV2BIZ";
import { v2Faqs } from "@/lib/biz-programs-v2";

// Native <details> keeps every answer in the HTML for crawlers.
export default function HomeFAQBIZ() {
  return (
    <section className="band" id="faq" aria-labelledby="faq-h">
      <div className="wrap">
        <div className="end-head">
          <div className="sec-head">
            <h2 id="faq-h">Yang biasa ditanyakan sebelum mulai</h2>
            <p>
              Pertanyaan Anda belum terjawab? Kita bahas langsung dengan konteks
              perusahaan Anda.
            </p>
          </div>
          <ConsultButtonV2BIZ preselect={{}} placement="faq" />
        </div>
        <div className="faq">
          {v2Faqs.map(({ question, answer }, i) => (
            <details key={question} name="home-faq" open={i === 0}>
              <summary>{question}</summary>
              <p className="v2-faq-answer">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
