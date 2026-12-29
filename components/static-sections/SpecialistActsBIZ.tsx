import SpecialistMockupBIZ from "@/components/elements/SpecialistMockupBIZ";
import type { SpecialistFigure, SpecialistWindow } from "@/lib/biz-specialist";

export interface SpecialistAct {
  id: string;
  name: string;
  problem: string;
  window: SpecialistWindow;
  metric?: SpecialistFigure;
  kpi: string;
  details: [label: string, text: string][];
  link?: { href: string; label: string };
}

export default function SpecialistActsBIZ({ acts }: { acts: SpecialistAct[] }) {
  return (
    <>
      <div className="jobs">
        {acts.map(({ metric, link, ...a }, i) => (
          <article className="job" id={a.id} key={a.id}>
            <div className="job-txt">
              <p className="job-no">0{i + 1}</p>
              <h3>{a.name}</h3>
              <p>{a.problem}</p>
            </div>
            <div className="job-art" aria-hidden="true">
              <div className="halftone" />
              <SpecialistMockupBIZ window={a.window} />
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
                {a.kpi}
              </p>
              <details className="more-d">
                <summary>Lihat cara kerjanya</summary>
                <dl>
                  {a.details.map(([label, text]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{text}</dd>
                    </div>
                  ))}
                </dl>
                {link && (
                  <a className="go" href={link.href}>
                    {link.label}
                  </a>
                )}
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
