import ConsultButtonV2BIZ from "@/components/buttons/ConsultButtonV2BIZ";
import { V2_H2, V2_LEAD, V2_SECTION, V2_SOURCE, V2_WRAP } from "@/lib/biz-home-v2";
import { specialistDivisions, specialistSyllabus, type SyllabusModule } from "@/lib/biz-specialists";

const columns: { key: keyof SyllabusModule; label: string }[] = [
  { key: "problem", label: "Masalah kerja" },
  { key: "exercise", label: "Latihan" },
  { key: "tools", label: "Tools" },
  { key: "output", label: "Output" },
  { key: "check", label: "Cara mengecek hasil" },
];

// Four modules each for HR, Marketing, and Finance, all rendered at once so every row is in the HTML.
export default function SpecialistSyllabusBIZ() {
  return (
    <section id="silabus" aria-labelledby="silabus-title" className={`${V2_SECTION} border-t border-v2-rule bg-v2-paper-2`}>
      <div className={V2_WRAP}>
        <div className="max-w-190">
          <p className="mb-4 text-sm font-bold text-v2-green">Silabus dan output</p>
          <h2 id="silabus-title" className={V2_H2}>
            Empat modul per divisi. Setiap modul menghasilkan sesuatu.
          </h2>
          <p className={`${V2_LEAD} mt-5`}>
            Dari masalah kerja sampai cara mengecek hasilnya. Contoh untuk HR, Marketing, dan Finance; divisi lain disusun dengan pola yang sama.
          </p>
        </div>

        <div className="mt-[clamp(36px,5vw,64px)] grid gap-[clamp(40px,5vw,64px)]">
          {specialistSyllabus.map(({ divisionId, modules }) => {
            const division = specialistDivisions.find((item) => item.id === divisionId)!;
            const titleId = `silabus-${divisionId}-title`;
            return (
              <article key={divisionId} id={`silabus-${divisionId}`} aria-labelledby={titleId} className="scroll-mt-24">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-v2-forest pb-4">
                  <div>
                    <h3 id={titleId} className="font-jakarta text-[clamp(1.45rem,2.4vw,1.9rem)] leading-tight font-extrabold tracking-[-0.03em]">
                      {division.name}
                    </h3>
                    <p className="mt-1 text-[0.95rem] text-v2-ink-2">Untuk {division.audience}</p>
                  </div>
                  <ConsultButtonV2BIZ
                    preselect={{ interest: "train", program: `specialist_${divisionId}` }}
                    placement="curriculum"
                    variant="outlineV2"
                    className="max-sm:w-full"
                  >
                    Bahas silabus {division.short}
                  </ConsultButtonV2BIZ>
                </div>

                {/* Desktop: one row per module. */}
                <table className="hidden w-full table-fixed border-collapse text-left text-[0.93rem] min-[960px]:table">
                  <caption className="sr-only">Silabus {division.name}: masalah kerja, latihan, tools, output, dan cara mengecek hasil</caption>
                  <colgroup>
                    <col className="w-[5%]" />
                    <col className="w-[21%]" />
                    <col className="w-[24%]" />
                    <col className="w-[13%]" />
                    <col className="w-[16%]" />
                    <col className="w-[21%]" />
                  </colgroup>
                  <thead>
                    <tr className="border-b border-v2-rule text-[0.78rem] text-v2-ink-3">
                      <th scope="col" className="py-3 pr-3 font-bold">
                        <span className="sr-only">Modul</span>
                      </th>
                      {columns.map((column) => (
                        <th key={column.key} scope="col" className="py-3 pr-5 font-bold">
                          {column.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {modules.map((module, index) => (
                      <tr key={module.output} className="border-b border-v2-rule align-top">
                        <th scope="row" className="py-5 pr-3 text-sm font-bold text-v2-green tabular-nums">
                          {String(index + 1).padStart(2, "0")}
                        </th>
                        <td className="py-5 pr-5 font-semibold">{module.problem}</td>
                        <td className="py-5 pr-5 text-v2-ink-2">{module.exercise}</td>
                        <td className="py-5 pr-5 text-v2-ink-2">{module.tools}</td>
                        <td className="py-5 pr-5 font-bold text-v2-forest">{module.output}</td>
                        <td className="py-5 pr-1 text-v2-ink-2">{module.check}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Mobile: one card per module with the same fields. */}
                <ol className="mt-4 grid gap-3 min-[960px]:hidden">
                  {modules.map((module, index) => (
                    <li key={module.output} className="rounded-xl border border-v2-rule bg-white p-5">
                      <p className="text-xs font-bold text-v2-green tabular-nums">Modul {String(index + 1).padStart(2, "0")}</p>
                      <p className="mt-1.5 text-[1.05rem] leading-snug font-bold">{module.problem}</p>
                      <dl className="mt-3 grid gap-2.5 text-[0.92rem]">
                        {columns.slice(1).map((column) => (
                          <div key={column.key} className="grid grid-cols-[96px_1fr] gap-3">
                            <dt className="text-v2-ink-3">{column.label}</dt>
                            <dd className={column.key === "output" ? "font-bold text-v2-forest" : "text-v2-ink-2"}>{module[column.key]}</dd>
                          </div>
                        ))}
                      </dl>
                    </li>
                  ))}
                </ol>
              </article>
            );
          })}
        </div>
        <p className={`${V2_SOURCE} mt-8`}>Durasi per modul dan contoh kasus disesuaikan dengan diagnostik awal dan tools yang dipakai tim Anda.</p>
      </div>
    </section>
  );
}
