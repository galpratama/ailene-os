import SolutionGlyphBIZ from "@/components/elements/SolutionGlyphBIZ";
import {
  SOLUTIONS_ROLE,
  SOLUTIONS_UPDATED,
  solutionActivities,
  type DivisionSolution,
} from "@/lib/biz-solutions";
import {
  CASE_STUDY_PUBLISHED,
  HUTAMA_KARYA_CASE_PATH,
  hutamaKaryaProgramResult,
} from "@/lib/biz-case-studies";
import type { ReactNode } from "react";

export function SolutionSchemaBIZ({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export function SolutionCrumbsBIZ({ items }: { items: [string, string][] }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        <li>
          <a href="/">Ailene for Business</a>
        </li>
        {items.map(([label, href], i) => (
          <li
            key={href}
            aria-current={i === items.length - 1 ? "page" : undefined}
          >
            {i === items.length - 1 ? label : <a href={href}>{label}</a>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function SolutionSectionBIZ({
  title,
  copy,
  id,
  tone = "",
  children,
  split = false,
}: {
  title: string;
  copy?: ReactNode;
  id: string;
  tone?: "" | "alt" | "forest";
  children: ReactNode;
  split?: boolean;
}) {
  return (
    <section className={`band ${tone}`} aria-labelledby={id}>
      <div className={`wrap ${split ? "split" : ""}`}>
        <div className={`sec-head ${split ? "!mb-0" : ""}`}>
          <h2 id={id}>{title}</h2>
          {copy && <p>{copy}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

export function SolutionAnswerBIZ({
  children,
  role = true,
}: {
  children: ReactNode;
  role?: boolean;
}) {
  return (
    <div className="answer">
      <h2>Jawaban singkat</h2>
      <p>{children}</p>
      {role && (
        <p className="role">
          <b>Peran Ailene.</b> {SOLUTIONS_ROLE}
        </p>
      )}
      <p className="meta">
        Disusun oleh tim Ailene for Business. Diperbarui {SOLUTIONS_UPDATED}.
      </p>
    </div>
  );
}

export function SolutionFAQBIZ({
  faq,
  tone = "alt",
}: {
  faq: string[][];
  tone?: "" | "alt";
}) {
  return (
    <SolutionSectionBIZ
      title="Pertanyaan yang sering muncul"
      id="faq-h"
      tone={tone}
    >
      <div className="faq">
        {faq.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </SolutionSectionBIZ>
  );
}

export function SolutionDivisionTileBIZ({
  division,
  dark = false,
  big = false,
}: {
  division: DivisionSolution;
  dark?: boolean;
  big?: boolean;
}) {
  return (
    <a
      className={`tile ${dark ? "dark" : ""} ${big ? "big" : ""}`}
      href={`/specialist/${division.slug}`}
    >
      <h3>{division.name}</h3>
      <p>{division.who}</p>
      <div className="gstrip" aria-hidden="true">
        {division.acts.map((a) => (
          <span key={a.id}>
            <SolutionGlyphBIZ kind={solutionActivities[a.id][0]} />
          </span>
        ))}
      </div>
      <p className="cnt">{division.acts.length} pekerjaan</p>
      <span className="go">Lihat aktivitas {division.short}</span>
    </a>
  );
}

export function SolutionProofBIZ() {
  if (!CASE_STUDY_PUBLISHED) return null;

  return (
    <a className="proof" href={HUTAMA_KARYA_CASE_PATH}>
      <span className="num">{hutamaKaryaProgramResult.value}</span>
      <span>
        <b>Divisi Human Capital, PT Hutama Karya (Persero)</b>
        <span className="block text-sm">
          {hutamaKaryaProgramResult.label} pada program AI Transformation 2026.
        </span>
      </span>
      <span className="go">Baca studi kasus</span>
    </a>
  );
}

export function SolutionServicesBIZ({
  team,
  copies,
}: {
  team: string;
  copies?: string[];
}) {
  const services = [
    [
      "Consult",
      "Konsultasi AI",
      `Memetakan pekerjaan tim ${team}, memilih use case prioritas, dan menyusun kebijakan pemakaian AI.`,
      "layanan-consult",
    ],
    [
      "Train",
      "Training corporate",
      "Training per divisi dengan pekerjaan nyata tim Anda: 1 sesi, 2 sesi, atau Transformation Sprint 10 minggu.",
      "layanan-train",
    ],
    [
      "Automate",
      "Otomasi alur kerja",
      "Use case yang sudah terbukti di kelas dijadikan alur kerja otomatis di sistem Anda.",
      "layanan-automate",
    ],
  ];
  return (
    <>
      <div className="prog">
        {services.map(([label, title, copy, anchor], i) => (
          <a key={label} href={`/#${anchor}`}>
            <span>
              <b>{title}</b>
              <span>{copies?.[i] ?? copy}</span>
            </span>
            <em>{label}</em>
          </a>
        ))}
      </div>
      <p className="muted small mt-3.5">
        Hasilnya dilaporkan per kuartal di <a href="/#rapor">Rapor AI</a>.
        Ailene tidak menjual lisensi tools AI.
      </p>
      <div className="mt-5">
        <SolutionProofBIZ />
      </div>
    </>
  );
}
