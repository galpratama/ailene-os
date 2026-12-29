import ConsultButtonV2BIZ from "@/components/buttons/ConsultButtonV2BIZ";
import {
  comparisonRows,
  programFormats,
  type ComparisonRow,
} from "@/lib/biz-programs-v2";
import Image from "next/image";

const phases = [
  {
    weeks: "Minggu 1-2",
    title: "Ukur dan sepakati target",
    copy: "Kesiapan setiap orang diukur, lalu pimpinan menyepakati targetnya.",
  },
  {
    weeks: "Minggu 3-9",
    title: "Praktik di pekerjaan nyata",
    copy: "Delapan lab dengan pekerjaan peserta sendiri. Satu champion untuk setiap 15 orang.",
  },
  {
    weeks: "Minggu 10",
    title: "Demo Day",
    copy: "Tim menunjukkan hasilnya ke Direksi, lalu kesiapan diukur ulang.",
  },
];

// The rows that decide the choice; the full table is on /sprint.
const shown: ComparisonRow[] = ["duration", "output", "mentoring", "demoDay"];

export default function HomeProgramsBIZ() {
  return (
    <section className="band" id="sprint" aria-labelledby="home-sprint-h">
      <div className="wrap">
        <div className="sec-head home-head">
          <h2 id="home-sprint-h">Sepuluh minggu, ditutup dengan angka</h2>
          <p>
            Transformation Sprint adalah program yang kami rekomendasikan. Waktu
            terbatas? Mulai dari workshop 1 atau 2 hari.
          </p>
          <a className="home-more" href="/sprint">
            Lihat jadwal lengkap Sprint
          </a>
        </div>
        <div className="home-sprint">
          <div>
            <ol className="home-weeks" aria-hidden="true">
              {Array.from({ length: 10 }, (_, i) => (
                <li key={i}>{i + 1}</li>
              ))}
            </ol>
            <ol className="home-phases">
              {phases.map(({ weeks, title, copy }) => (
                <li key={weeks}>
                  <span>{weeks}</span>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </li>
              ))}
            </ol>
          </div>
          <figure>
            <Image
              src="/biz/v2/demoday-winners.webp"
              width={760}
              height={570}
              alt="Pemenang Demo Day berdiri di panggung memegang penghargaan"
            />
            <figcaption>Demo Day, minggu 10</figcaption>
          </figure>
        </div>
        <ul id="program" className="home-programs" aria-label="Format program">
          {programFormats.map((program) => (
            <li
              key={program.id}
              className={program.recommended ? "best" : undefined}
            >
              {program.recommended && (
                <div className="halftone" aria-hidden="true" />
              )}
              <p className="home-mode">
                {program.mode}
                {program.recommended && <b>Direkomendasikan</b>}
              </p>
              <h3>{program.name}</h3>
              <p>{program.rows.fit}.</p>
              <dl>
                {comparisonRows
                  .filter(([key]) => shown.includes(key))
                  .map(([key, label]) => (
                    <div key={key}>
                      <dt>{label}</dt>
                      <dd>{program.rows[key]}</dd>
                    </div>
                  ))}
              </dl>
              <ConsultButtonV2BIZ
                preselect={{ interest: "train", program: program.id }}
                placement="programs"
                variant={program.recommended ? "forestV2" : "outlineV2"}
                className="w-full"
              >
                Bahas {program.short}
              </ConsultButtonV2BIZ>
            </li>
          ))}
        </ul>
        <p className="muted small mt-5.5">
          Harga dan jadwal disusun per perusahaan setelah konsultasi.{" "}
          <a href="/sprint#program">Bandingkan lengkapnya</a>.
        </p>
      </div>
    </section>
  );
}
