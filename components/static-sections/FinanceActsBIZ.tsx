import FinanceMockupBIZ from "@/components/elements/FinanceMockupBIZ";
import type { DivisionSolution } from "@/lib/biz-solutions";

export default function FinanceActsBIZ({
  acts,
}: {
  acts: DivisionSolution["acts"];
}) {
  return (
    <>
      <div className="jobs">
        {acts.map((a, i) => (
          <article className="job" id={a.id} key={a.id}>
            <div className="job-txt">
              <p className="job-no">0{i + 1}</p>
              <h3>{a.name}</h3>
              <p>{a.problem}</p>
            </div>
            <div className="job-art" aria-hidden="true">
              <div className="halftone" />
              <FinanceMockupBIZ id={a.id} />
            </div>
            <div className="job-foot">
              {a.metric && (
                <p className="job-stat">
                  <strong>{a.metric.value}</strong>
                  <span>
                    {a.metric.text}{" "}
                    <a
                      href={a.metric.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {a.metric.source}
                    </a>
                  </span>
                </p>
              )}
              {a.kpi && (
                <p className="job-kpi">
                  <b>Yang kita ukur di tim Anda</b>
                  {a.kpi}
                </p>
              )}
              <details className="more-d">
                <summary>Lihat cara kerjanya</summary>
                <dl>
                  {[
                    ["Yang dikerjakan tim dengan AI", a.ai],
                    ["Cara mengecek hasil", a.check],
                    ["Output yang dibawa pulang", a.output],
                    ["Tools", `${a.tools} (lisensi milik perusahaan Anda)`],
                  ].map(([label, text]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{text}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            </div>
          </article>
        ))}
      </div>
      <p className="muted small mt-5.5">
        Angka besar di tiap kartu berasal dari riset luar, bukan hasil klien
        Ailene dan bukan janji hasil. Angka di dalam gambar hanya contoh.
        Kondisi tim Anda kita ukur sendiri, sebelum dan sesudah training.
      </p>
    </>
  );
}
