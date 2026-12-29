"use client";

import {
  AcademyAssessmentMockV2BIZ,
  AcademyProgressMockV2BIZ,
  AcademyUseCaseMockV2BIZ,
  BrowserMock,
  Row,
  StatCard,
} from "@/components/elements/AcademyMocksV2BIZ";
import RaporStatusLabelBIZ from "@/components/labels/RaporStatusLabelBIZ";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const panels: {
  tab: string;
  hint: string;
  title: string;
  points: [strong: string, rest: string][];
  extra?: ReactNode;
  mock: ReactNode;
}[] = [
  {
    tab: "Progres seperti game",
    hint: "Level, XP, leaderboard",
    title: "Logo Anda, kurikulum Anda, semua datanya di satu tempat",
    points: [
      ["Naik level", " dari Foundation ke Practitioner, lewat tugas praktik"],
      ["XP", " dari use case, prompt, dan latihan yang diselesaikan"],
      ["Leaderboard", " per departemen, kohort, dan tim"],
      ["Domain sendiri", ", misalnya belajar.perusahaananda.co.id"],
    ],
    mock: <AcademyProgressMockV2BIZ />,
  },
  {
    tab: "Setiap karyawan diukur",
    hint: "Pre-assessment",
    title: "Setiap karyawan punya skornya sendiri",
    points: [
      ["Tiga dimensi, enam pilar kompetensi", ", skor per orang 0 sampai 5"],
      ["Band 1 sampai 5", ", dari baru mengenal sampai memimpin perubahan"],
      ["Satu jalur per peran", ", dilacak setiap minggu"],
      ["Bukti nyata", " dari pekerjaan yang dikirim, bukan video ditonton"],
    ],
    extra: (
      <p className="muted small mt-4">
        Dibangun di atas CFTE AI Proficiency Framework.
      </p>
    ),
    mock: <AcademyAssessmentMockV2BIZ />,
  },
  {
    tab: "Setiap use case diverifikasi",
    hint: "Bukti kerja",
    title: "Setiap jam yang dihemat ada buktinya",
    points: [
      ["Sebelum dan sesudah", ", diisi oleh karyawan"],
      ["Bukti kerja", " dilampirkan"],
      [
        "Diperiksa champion",
        ", karyawan internal yang membimbing rekan di divisinya, sebelum masuk hitungan",
      ],
    ],
    mock: <AcademyUseCaseMockV2BIZ />,
  },
  {
    tab: "Tampilan Direksi",
    hint: "ROI per divisi",
    title: "Satu halaman untuk rapat Direksi",
    points: [
      ["Per divisi", ": terlatih, aktif mingguan, kesiapan, use case, dan jam"],
      ["Diperbarui", " setiap kuartal"],
      ["Ekspor PDF", " untuk rapat Direksi"],
    ],
    extra: (
      <a href="#rapor" className="home-more">
        Lihat contoh Rapor AI
      </a>
    ),
    mock: (
      <BrowserMock
        url="ROI & produktivitas · Kuartal ini"
        label="Contoh tampilan Direksi"
      >
        <div className="p-4.5">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <StatCard label="Jam dihemat / bln" value="1.240" />
            <StatCard label="Karyawan terlatih" value="412" />
            <StatCard label="Aktif mingguan" value="56%" />
            <StatCard label="Ailene Score" value="37→59" />
          </div>
          {(
            [
              ["Sales", "58 → 79", "ok"],
              ["Finance", "41 → 72", "ok"],
              ["Operations", "29 → 44", "warn"],
              ["Legal", "22 → 40", "risk"],
            ] as const
          ).map(([division, change, status], index) => (
            <Row
              key={division}
              className={`max-sm:gap-1 ${index === 0 ? "mt-3" : ""}`}
            >
              <b>{division}</b>
              <span className="whitespace-nowrap tabular-nums">{change}</span>
              <RaporStatusLabelBIZ status={status} size="sm" />
            </Row>
          ))}
        </div>
      </BrowserMock>
    ),
  },
];

export default function HomeLmsBIZ() {
  const [selected, setSelected] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const moveTab = (event: KeyboardEvent, index: number) => {
    const last = panels.length - 1;
    const targets: Record<string, number> = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    };
    const next = targets[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setSelected(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section className="band alt" id="academy" aria-labelledby="home-lms-h">
      <div className="wrap">
        <div className="sec-head home-head">
          <h2 id="home-lms-h">Semua hasilnya tercatat di LMS Anda sendiri</h2>
          <p>
            Karyawan melihat level dan skornya. Direksi melihat adopsinya per
            divisi.
          </p>
          <a className="home-more" href="/lms">
            Lihat LMS
          </a>
        </div>
        <div className="home-lms">
          <div role="tablist" aria-label="Fitur LMS perusahaan">
            {panels.map((panel, index) => (
              <button
                key={panel.tab}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`home-lms-tab-${index}`}
                aria-controls={`home-lms-panel-${index}`}
                aria-selected={selected === index}
                tabIndex={selected === index ? 0 : -1}
                onClick={() => setSelected(index)}
                onKeyDown={(event) => moveTab(event, index)}
              >
                {panel.tab}
                <small>{panel.hint}</small>
              </button>
            ))}
          </div>
          {panels.map((panel, index) => (
            <div
              key={panel.tab}
              role="tabpanel"
              id={`home-lms-panel-${index}`}
              aria-labelledby={`home-lms-tab-${index}`}
              tabIndex={0}
              hidden={selected !== index}
              className="home-lms-panel"
            >
              <div className="home-lms-txt">
                <h3>{panel.title}</h3>
                <ul>
                  {panel.points.map(([strong, rest]) => (
                    <li key={strong}>
                      <b>{strong}</b>
                      {rest}
                    </li>
                  ))}
                </ul>
                {panel.extra}
              </div>
              <div className="home-lms-art">
                <div className="halftone" aria-hidden="true" />
                {panel.mock}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
