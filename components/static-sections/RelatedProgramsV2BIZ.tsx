import { V2_WRAP, type V2Page } from "@/lib/biz-home-v2";
import { IconArrowUpRight } from "@tabler/icons-react";

const programs: { page: V2Page; name: string; hint: string; href: string }[] = [
  { page: "sprint", name: "Transformation Sprint", hint: "10 minggu, ditutup Demo Day dan Rapor AI", href: "/sprint" },
  { page: "specialist", name: "Specialist per divisi", hint: "HR, Marketing, Finance, dan 6 divisi lain", href: "/specialist" },
  { page: "lms", name: "LMS perusahaan", hint: "Pantau adopsi AI per karyawan dan divisi", href: "/lms" },
  { page: "governance", name: "Keamanan data", hint: "NDA, DPA, dan kebijakan AI selaras UU PDP", href: "/governance" },
];

// Crawlable links between the service routes, minus the page the visitor is on.
export default function RelatedProgramsV2BIZ({ current }: { current: V2Page }) {
  return (
    <nav aria-labelledby={`related-${current}`} className="border-t border-v2-rule bg-v2-paper py-[clamp(48px,6vw,80px)]">
      <div className={V2_WRAP}>
        <h2 id={`related-${current}`} className="text-sm font-bold text-v2-green">
          Program terkait
        </h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-3">
          {programs
            .filter((program) => program.page !== current)
            .map((program) => (
              <li key={program.href} className="min-w-0">
                <a
                  href={program.href}
                  className="group flex h-full items-start justify-between gap-4 rounded-xl border border-v2-rule bg-white p-5 transition-[border-color,scale] duration-200 ease-out-strong hover:border-v2-forest active:scale-[0.99] motion-reduce:scale-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-v2-green"
                >
                  <span>
                    <b className="block text-[1.05rem]">{program.name}</b>
                    <span className="mt-1 block text-[0.9rem] text-v2-ink-2">{program.hint}</span>
                  </span>
                  <IconArrowUpRight
                    size={18}
                    aria-hidden="true"
                    className="mt-0.5 flex-none text-v2-ink-3 transition-[translate,color] duration-200 ease-out-strong group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-v2-forest motion-reduce:transition-none"
                  />
                </a>
              </li>
            ))}
        </ul>
      </div>
    </nav>
  );
}
