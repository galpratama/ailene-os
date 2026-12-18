import { hkTransformationCase as hk } from "@/lib/biz-hutama-karya";
import SolutionGlyphBIZ from "@/components/elements/SolutionGlyphBIZ";
import CaseStudyImpactLabelBIZ from "@/components/labels/CaseStudyImpactLabelBIZ";

// Rounded shares in the copy; bar proportions retain the reference's underlying estimates.
const proportions = [50.8, 23.7, 21.6, 3.9];
const results = [
  ["83–94%", "lebih cepat per penilaian"],
  ["±3 menit", "untuk dipakai rekan lain"],
  ["67–85%", "lebih cepat per pekerjaan"],
  ["45 mnt → detik", "per permintaan riwayat"],
];

export default function HutamaKaryaImpactBIZ() {
  return (
    <section className="band alt" id="angka" aria-labelledby="angka-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="angka-h">Ini angkanya.</h2>
          <p>
            20+ alat kerja dibangun sendiri oleh tim HC. Kami kelompokkan
            menurut fungsi Human Capital, supaya mudah dipetakan ke tim Anda.
          </p>
        </div>
        <div className="fcards">
          {hk.impacts.map((impact, i) => (
            <article
              className={`fcard f-${impact.id} ${i === 0 ? "lead" : ""}`}
              key={impact.id}
            >
              <div className="fc-top">
                <span className="cc-ic">
                  <SolutionGlyphBIZ kind={impact.kind} />
                </span>
                <CaseStudyImpactLabelBIZ>
                  {impact.share}
                </CaseStudyImpactLabelBIZ>
              </div>
              <h3>{impact.name}</h3>
              <p className="hrs">
                <b>{impact.hours}</b> jam per tahun
              </p>
              <div className="sbar" aria-hidden="true">
                <i style={{ width: `${proportions[i]}%` }} />
              </div>
              <p className="line">{impact.copy}</p>
              <p className="ex">{impact.evidence}</p>
              <p className="kpi">
                <b>{results[i][0]}</b> {results[i][1]}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
