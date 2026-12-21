import AppButton from "@/components/buttons/AppButton";
import { V2_H3, V2_WRAP } from "@/lib/biz-home-v2";
import { buildDemoReport, RAPOR_DEMO_PATH } from "@/lib/biz-rapor-demo";
import { IconArrowUpRight, IconCheck } from "@tabler/icons-react";

export default function RaporDemoTeaserBIZ({
  source,
}: {
  source: "lms" | "sprint";
}) {
  const report = buildDemoReport(3);
  return (
    <section
      aria-labelledby={`rapor-demo-${source}`}
      className="border-y border-v2-rule bg-v2-paper-2 py-12 sm:py-18"
    >
      <div
        className={`${V2_WRAP} grid items-center gap-8 lg:grid-cols-[1fr_0.9fr] lg:gap-16`}
      >
        <div>
          <p className="text-xs font-bold tracking-[0.1em] text-v2-green uppercase">
            Demo produk · data sintetis
          </p>
          <h2 id={`rapor-demo-${source}`} className={`${V2_H3} mt-3`}>
            {source === "lms"
              ? "Lihat progres dan hasil kerja tim."
              : "Lihat contoh hasil Sprint."}
          </h2>
          <p className="mt-4 max-w-150 text-base leading-relaxed text-v2-ink-2">
            Buka contoh rapor per divisi. Lihat jam yang dihemat, pekerjaan yang
            sudah diperiksa, dan tim yang masih perlu dibantu.
          </p>
          <AppButton
            href={RAPOR_DEMO_PATH}
            variant="forestV2"
            size="cta"
            trackPlacement={source === "lms" ? "lms" : "programs"}
            ctaId={`rapor_demo_${source}`}
            className="mt-6"
          >
            Jelajahi demo Rapor AI
            <IconArrowUpRight size={18} aria-hidden="true" />
          </AppButton>
          <p className="mt-3 text-xs text-v2-ink-3">
            {source === "lms" ? (
              <>
                Ingin program pendampingannya?{" "}
                <a
                  href="/sprint"
                  className="font-bold underline underline-offset-4"
                >
                  Lihat Transformation Sprint.
                </a>
              </>
            ) : (
              <>
                Ingin tahu platformnya?{" "}
                <a
                  href="/lms"
                  className="font-bold underline underline-offset-4"
                >
                  Lihat LMS perusahaan.
                </a>
              </>
            )}
          </p>
        </div>
        <div className="rounded-2xl border border-v2-rule bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-v2-rule pb-4">
            <h3 className="font-extrabold">Rapor AI · Q4</h3>
            <span className="rounded-full bg-v2-lime-wash px-2.5 py-1 text-xs font-bold text-v2-green">
              Contoh ilustrasi
            </span>
          </div>
          <dl className="grid grid-cols-2 gap-4 py-5">
            <div>
              <dt className="text-xs text-v2-ink-3">
                Jam terverifikasi / bulan
              </dt>
              <dd className="mt-2 text-3xl font-extrabold tracking-tight tabular-nums">
                {report.hours.toLocaleString("id-ID")}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-v2-ink-3">Use case terverifikasi</dt>
              <dd className="mt-2 text-3xl font-extrabold tracking-tight tabular-nums">
                {report.cases}
              </dd>
            </div>
          </dl>
          <ul className="space-y-3 border-t border-v2-rule pt-4 text-sm text-v2-ink-2">
            {[
              "Siswa mengirim bukti sebelum dan sesudah",
              "Champion memeriksa mutu dan asumsi",
              "Sponsor membaca hasil dan rencana 30 hari",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <IconCheck
                  size={17}
                  className="mt-0.5 shrink-0 text-v2-green"
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
