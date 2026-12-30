import ConsultButtonV2BIZ from "@/components/buttons/ConsultButtonV2BIZ";
import { comparisonRows, programFormats } from "@/lib/biz-programs-v2";

// One table on every screen; on phones each program stacks its own answers under the question.
export default function SprintCompareBIZ() {
  return (
    <section className="band" id="program" aria-labelledby="program-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="program-h">Workshop dulu, atau langsung Sprint?</h2>
          <p>
            Kalau tujuannya menyamakan dasar, workshop cukup. Kalau perlu angka
            untuk Direksi, pilih Sprint.
          </p>
        </div>
        <table className="sprint-table">
          <caption className="sr-only">
            Perbandingan Workshop 1 hari, Workshop 2 hari, dan Transformation
            Sprint
          </caption>
          <thead>
            <tr>
              <td />
              {programFormats.map((p) => (
                <th
                  key={p.id}
                  scope="col"
                  className={p.recommended ? "best" : undefined}
                >
                  <span>{p.name}</span>
                  <small>
                    {p.duration}, {p.mode.toLowerCase()}
                  </small>
                  {p.recommended && <em>Direkomendasikan</em>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparisonRows.map(([key, label]) => (
              <tr key={key}>
                <th scope="row">{label}</th>
                {programFormats.map((p) => (
                  <td
                    key={p.id}
                    data-label={p.short}
                    className={p.recommended ? "best" : undefined}
                  >
                    {p.rows[key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td />
              {programFormats.map((p) => (
                <td key={p.id} className={p.recommended ? "best" : undefined}>
                  <ConsultButtonV2BIZ
                    preselect={{ interest: "train", program: p.id }}
                    placement="programs"
                    variant={p.recommended ? "forestV2" : "outlineV2"}
                    className="w-full"
                  >
                    Bahas {p.short}
                  </ConsultButtonV2BIZ>
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
        <p className="muted small mt-5.5">
          Harga dan jadwal disusun per perusahaan setelah konsultasi.
        </p>
      </div>
    </section>
  );
}
