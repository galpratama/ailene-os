import ConsultButtonV2BIZ from "@/components/buttons/ConsultButtonV2BIZ";
import { V2_H2, V2_LEAD, V2_SECTION, V2_SOURCE, V2_WRAP } from "@/lib/biz-home-v2";
import { comparisonRows, programFormats, type ProgramFormat } from "@/lib/biz-programs-v2";

function ProgramCta({ program }: { program: ProgramFormat }) {
  return (
    <ConsultButtonV2BIZ
      preselect={{ interest: "train", program: program.id }}
      placement="programs"
      variant={program.recommended ? "forestV2" : "outlineV2"}
      className="w-full"
    >
      Bahas {program.name}
    </ConsultButtonV2BIZ>
  );
}

function RecommendedTag() {
  return <span className="inline-flex rounded-full bg-v2-lime px-2.5 py-1 text-[0.72rem] font-extrabold text-v2-forest">Direkomendasikan</span>;
}

// Workshop 1 hari, Workshop 2 hari, and the Sprint side by side; used on / and /sprint so the facts match.
export default function CompareProgramsV2BIZ({ id = "program" }: { id?: string }) {
  const headingId = `${id}-title`;
  return (
    <section id={id} aria-labelledby={headingId} className={`${V2_SECTION} border-t border-v2-rule bg-v2-paper-2`}>
      <div className={V2_WRAP}>
        <div className="max-w-190">
          <p className="mb-4 text-sm font-bold text-v2-green">Pilih format program</p>
          <h2 id={headingId} className={V2_H2}>
            Workshop atau Sprint?
          </h2>
          <p className={`${V2_LEAD} mt-5`}>
            Workshop menyamakan dasar dalam satu atau dua hari. Sprint mengubah cara kerja dan menutupnya dengan angka untuk Direksi.
          </p>
        </div>

        {/* Desktop: one table, programs as columns. */}
        <div className="mt-[clamp(36px,5vw,56px)] hidden overflow-hidden rounded-2xl border border-v2-rule bg-white min-[880px]:block">
          <table className="w-full table-fixed border-collapse text-left text-[0.95rem]">
            <caption className="sr-only">Perbandingan Workshop 1 hari, Workshop 2 hari, dan Transformation Sprint</caption>
            <colgroup>
              <col className="w-[22%]" />
              {programFormats.map((program) => (
                <col key={program.id} className={program.recommended ? "bg-v2-green-soft/60" : undefined} />
              ))}
            </colgroup>
            <thead>
              <tr className="border-b border-v2-rule align-top">
                <td className="p-6" />
                {programFormats.map((program) => (
                  <th key={program.id} scope="col" className="p-6 font-normal">
                    <span className="flex min-h-7 items-center">{program.recommended && <RecommendedTag />}</span>
                    <span className="mt-2 block font-jakarta text-[1.35rem] leading-tight font-extrabold tracking-[-0.025em]">{program.name}</span>
                    <span className="mt-1 block text-sm text-v2-ink-3">
                      {program.duration} · {program.mode}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map(([key, label]) => (
                <tr key={key} className="border-b border-v2-rule align-top">
                  <th scope="row" className="px-6 py-4.5 text-sm font-bold text-v2-ink-2">
                    {label}
                  </th>
                  {programFormats.map((program) => (
                    <td key={program.id} className={`px-6 py-4.5 ${program.recommended ? "font-semibold text-v2-forest" : "text-v2-ink"}`}>
                      {program.rows[key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td className="p-6" />
                {programFormats.map((program) => (
                  <td key={program.id} className="p-6">
                    <ProgramCta program={program} />
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Mobile: the same facts, one card per program. */}
        <ol className="mt-9 grid gap-4 min-[880px]:hidden">
          {programFormats.map((program) => (
            <li
              key={program.id}
              className={`rounded-2xl border bg-white p-5.5 ${program.recommended ? "border-v2-forest shadow-[0_24px_48px_-32px_rgb(10_32_22/0.5)]" : "border-v2-rule"}`}
            >
              {program.recommended && <RecommendedTag />}
              <h3 className={`font-jakarta text-[1.4rem] leading-tight font-extrabold tracking-[-0.025em] ${program.recommended ? "mt-3" : ""}`}>
                {program.name}
              </h3>
              <p className="mt-1 text-sm text-v2-ink-3">
                {program.duration} · {program.mode}
              </p>
              <dl className="mt-4 border-t border-v2-rule">
                {comparisonRows.map(([key, label]) => (
                  <div key={key} className="grid grid-cols-[112px_1fr] gap-3 border-b border-v2-rule py-3 text-[0.92rem]">
                    <dt className="font-bold text-v2-ink-2">{label}</dt>
                    <dd>{program.rows[key]}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5">
                <ProgramCta program={program} />
              </div>
            </li>
          ))}
        </ol>

        <p className={`${V2_SOURCE} mt-4`}>Harga dan jadwal disusun per perusahaan setelah konsultasi.</p>
      </div>
    </section>
  );
}
