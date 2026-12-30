import ConsultButtonV2BIZ from "@/components/buttons/ConsultButtonV2BIZ";
import SpecialistDivisionTabsBIZ from "@/components/elements/SpecialistDivisionTabsBIZ";
import SpecialistMockupBIZ from "@/components/elements/SpecialistMockupBIZ";
import type { ProgramInterest } from "@/lib/biz-programs-v2";
import type { DivisionSolution } from "@/lib/biz-solutions";
import { getSpecialistContent } from "@/lib/biz-specialist";
import { ArrowRight } from "lucide-react";

// The job whose window stands for the division; nine divisions, nine different windows.
const featured: Record<string, string> = {
  "human-capital": "asisten-kebijakan",
  finance: "laporan-bulanan",
  marketing: "social-media",
  sales: "review-pipeline",
  operations: "inventori",
  executive: "prioritas-use-case",
  legal: "review-kontrak",
  it: "coding",
  "customer-service": "qa-percakapan",
};

// Divisions with their own form option keep it; the rest fall back to "divisi lain".
const programs: Record<string, ProgramInterest> = {
  "human-capital": "specialist_hr",
  marketing: "specialist_marketing",
  finance: "specialist_finance",
};

function Panel({ division: d }: { division: DivisionSolution }) {
  const act = d.acts.find(({ id }) => id === featured[d.slug])!;
  const { window, kpi } = getSpecialistContent(d.slug).acts[act.id];
  return (
    <>
      <div className="lab-top">
        <div className="lab-txt">
          <h3>{d.name}</h3>
          <p>{d.who}.</p>
          <p className="job-kpi">
            <b>Yang kita ukur, misalnya</b>
            {kpi}
          </p>
          <div className="lab-btns">
            <ConsultButtonV2BIZ
              preselect={{
                interest: "train",
                program: programs[d.slug] ?? "specialist_lain",
              }}
              placement="curriculum"
              variant="outlineV2"
            >
              Bahas program {d.short}
            </ConsultButtonV2BIZ>
            <a className="lab-more" href={`/specialist/${d.slug}`}>
              Halaman {d.short}
              <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="job-art" aria-hidden="true">
          <div className="halftone" />
          <SpecialistMockupBIZ window={window} />
        </div>
      </div>
      <table className="lab-table">
        <caption className="sr-only">Isi latihan {d.name}</caption>
        <thead>
          <tr>
            <th scope="col">Pekerjaan</th>
            <th scope="col">Yang dilatihkan</th>
            <th scope="col">Dibawa pulang</th>
            <th scope="col">Cara mengecek</th>
          </tr>
        </thead>
        <tbody>
          {d.acts.map((a) => (
            <tr key={a.id}>
              <th scope="row">{a.name}</th>
              <td data-label="Yang dilatihkan">{a.ai}</td>
              <td data-label="Dibawa pulang">
                <b>{a.output}</b>
              </td>
              <td data-label="Cara mengecek">{a.check}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

// Every panel is in the HTML, so crawlers read all nine.
export default function SpecialistSyllabusBIZ({
  divisions,
}: {
  divisions: DivisionSolution[];
}) {
  return (
    <section className="band alt" id="silabus" aria-labelledby="silabus-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="silabus-h">Yang dikerjakan di kelas, per divisi</h2>
          <p>
            Pekerjaan yang dilatihkan, hasil yang dibawa pulang, dan cara
            mengecek kalau AI salah.
          </p>
        </div>
        <SpecialistDivisionTabsBIZ
          tabs={divisions.map((d) => ({
            slug: d.slug,
            label: d.short,
            panel: <Panel division={d} />,
          }))}
        />
        <p className="muted small mt-5.5">
          Isi di dalam gambar hanya contoh. Durasi dan contoh kasus disesuaikan
          dari diagnostik awal dan tools yang dipakai tim Anda.
        </p>
      </div>
    </section>
  );
}
