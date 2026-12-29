import SpecialistMockupBIZ from "@/components/elements/SpecialistMockupBIZ";
import type { SpecialistContent } from "@/lib/biz-specialist";
import type { DivisionSolution } from "@/lib/biz-solutions";

export default function SpecialistActsBIZ({
  acts,
  details,
}: {
  acts: DivisionSolution["acts"];
  details: SpecialistContent["acts"];
}) {
  return (
    <>
      <div className="jobs">
        {acts.map((a, i) => {
          const { metric, kpi, window } = details[a.id];
          return (
            <article className="job" id={a.id} key={a.id}>
              <div className="job-txt">
                <p className="job-no">0{i + 1}</p>
                <h3>{a.name}</h3>
                <p>{a.problem}</p>
              </div>
              <div className="job-art" aria-hidden="true">
                <div className="halftone" />
                <SpecialistMockupBIZ window={window} />
              </div>
              <div className="job-foot">
                {metric && (
                  <p className="job-stat">
                    <strong>{metric.value}</strong>
                    <span>
                      {metric.text}{" "}
                      <a
                        href={metric.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {metric.source}
                      </a>
                    </span>
                  </p>
                )}
                <p className="job-kpi">
                  <b>Yang kita ukur di tim Anda</b>
                  {kpi}
                </p>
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
          );
        })}
      </div>
      <p className="muted small mt-5.5">
        Angka besar di tiap kartu berasal dari riset luar, bukan hasil klien
        Ailene dan bukan janji hasil. Angka di dalam gambar hanya contoh.
        Kondisi tim Anda kita ukur sendiri, sebelum dan sesudah training.
      </p>
    </>
  );
}
