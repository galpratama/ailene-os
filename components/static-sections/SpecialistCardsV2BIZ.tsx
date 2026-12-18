import {
  V2_H2,
  V2_LEAD,
  V2_SECTION,
  V2_TEXT_LINK,
  V2_WRAP,
} from "@/lib/biz-home-v2";
import { specialistDivisions } from "@/lib/biz-specialists";
import { IconArrowRight } from "@tabler/icons-react";

const featured = ["hr", "marketing", "finance"];

// Three division entry points on the home.
export default function SpecialistCardsV2BIZ() {
  const divisions = featured.flatMap((id) =>
    specialistDivisions.filter((division) => division.id === id),
  );
  return (
    <section
      id="specialist"
      aria-labelledby="v2-specialist"
      className={`${V2_SECTION} border-t border-v2-rule bg-v2-paper`}
    >
      <div className={V2_WRAP}>
        <div className="flex flex-col gap-6 min-[900px]:flex-row min-[900px]:items-end min-[900px]:justify-between">
          <div className="max-w-190">
            <p className="mb-4 text-sm font-bold text-v2-green">
              Specialist per divisi
            </p>
            <h2 id="v2-specialist" className={V2_H2}>
              Latihan yang mengikuti pekerjaan divisi.
            </h2>
            <p className={`${V2_LEAD} mt-5`}>
              Setiap jalur memakai tugas, tools, dan risiko kerja divisinya,
              lalu ditutup dengan hasil lab yang dibawa pulang.
            </p>
          </div>
          <a
            href="/specialist"
            className={`${V2_TEXT_LINK} inline-flex min-h-11 flex-none items-center`}
          >
            Lihat semua {specialistDivisions.length} divisi
          </a>
        </div>
        <ul className="mt-[clamp(36px,5vw,56px)] grid gap-4 min-[860px]:grid-cols-3">
          {divisions.map((division) => (
            <li key={division.id} className="min-w-0">
              <a
                href={`/specialist/${division.id === "hr" ? "human-capital" : division.id}`}
                className="group flex h-full flex-col rounded-2xl border border-v2-rule bg-white p-6 transition-[border-color,box-shadow,scale] duration-200 ease-out-strong hover:border-v2-forest active:scale-[0.99] motion-reduce:scale-none hover:shadow-[0_24px_48px_-32px_rgb(10_32_22/0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-v2-green sm:p-7"
              >
                <span className="text-sm font-bold text-v2-green">
                  {division.name}
                </span>
                <span className="mt-4 block font-jakarta text-[1.45rem] leading-[1.15] font-extrabold tracking-[-0.03em] text-balance">
                  {division.labOutput}
                </span>
                <span className="mt-3 block text-[0.95rem] text-v2-ink-2">
                  {division.challenge}
                </span>
                <span className="mt-auto flex items-center gap-1.5 pt-6 font-bold text-v2-forest">
                  Lihat aktivitas {division.short}
                  <IconArrowRight
                    size={17}
                    aria-hidden="true"
                    className="transition-transform duration-200 ease-out-strong group-hover:translate-x-1 motion-reduce:transition-none"
                  />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
