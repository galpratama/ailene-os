import type { SpecialistContent } from "@/lib/biz-specialist";

export default function SpecialistReturnsBIZ({
  quote,
  returns,
}: Pick<SpecialistContent, "quote" | "returns">) {
  return (
    <section className="band" aria-labelledby="returns-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="returns-h">ROI-nya ada, asal hasilnya dihitung</h2>
        </div>
        <div className="returns">
          <figure>
            <div className="halftone" aria-hidden="true" />
            <blockquote cite={quote.url} lang="en">
              “{quote.text}”
            </blockquote>
            <figcaption>
              <b>{quote.name}</b>
              <span>{quote.role}</span>
              <span>
                <a href={quote.url} target="_blank" rel="noopener noreferrer">
                  {quote.source}
                </a>
              </span>
            </figcaption>
          </figure>
          {returns.map(({ value, text, source, url }) => (
            <div className="return" key={value}>
              <a href={url} target="_blank" rel="noopener noreferrer">
                {source}
              </a>
              <strong>{value}</strong>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <p className="muted small mt-5.5">
          Angka dan kutipan di atas dari sumber luar, bukan hasil klien Ailene.
        </p>
      </div>
    </section>
  );
}
