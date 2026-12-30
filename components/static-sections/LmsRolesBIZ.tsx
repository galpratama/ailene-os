import AppButton from "@/components/buttons/AppButton";
import { RAPOR_DEMO_PATH } from "@/lib/biz-rapor-demo";
import { Check, Download, Star, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

function Screen({
  title,
  badge = "Contoh",
  children,
}: {
  title: string;
  badge?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="lms-win">
      <div className="lms-win-head">
        <b>{title}</b>
        <em>{badge}</em>
      </div>
      {children}
    </div>
  );
}

const path: [name: string, state: string, tone: "done" | "now" | "next"][] = [
  ["Pre-test", "Nilai 55", "done"],
  ["Materi dan video", "Selesai", "done"],
  ["Post-test", "Kerjakan", "now"],
  ["Kirim use case", "Jumat", "next"],
];

function EmployeeScreen() {
  return (
    <Screen title="Hari ini">
      <div className="lms-focus">
        <span>Fokus hari ini</span>
        <b>Post-test chapter 3</b>
        <i>Mulai</i>
      </div>
      <div className="lms-cols">
        <ul className="lms-path">
          {path.map(([name, state, tone]) => (
            <li key={name} className={tone}>
              <i>{tone === "done" && <Check size={12} strokeWidth={3} />}</i>
              {name}
              <span>{state}</span>
            </li>
          ))}
        </ul>
        <div className="lms-level">
          <span>Level 2</span>
          <strong>
            1.240 <small>XP</small>
          </strong>
          <i>
            <i style={{ width: "62%" }} />
          </i>
          <span>
            <Star size={13} fill="currentColor" />
            Peringkat 2 dari 24
          </span>
        </div>
      </div>
    </Screen>
  );
}

const reviews: [who: string, what: string, time: string][] = [
  ["RK", "Rekap penjualan cabang", "180 → 40 mnt"],
  ["DP", "Draf balasan klaim", "30 → 10 mnt"],
  ["AN", "Notulen rapat mingguan", "60 → 15 mnt"],
];
const team: [label: string, count: number, tone: string][] = [
  ["Sesuai target", 9, "ok"],
  ["Perlu perhatian", 3, "warn"],
  ["Tertinggal", 2, "risk"],
];

function ChampionScreen() {
  return (
    <Screen title="Review tugas">
      <ul className="lms-filters">
        <li className="on">Belum direview 3</li>
        <li>Menunggu revisi 1</li>
        <li>Sudah diterima 12</li>
      </ul>
      <ul className="lms-reviews">
        {reviews.map(([who, what, time]) => (
          <li key={what}>
            <i>{who}</i>
            <span>
              <b>{what}</b>
              {time}
            </span>
            <em>Review</em>
          </li>
        ))}
      </ul>
      <ul className="lms-team">
        {team.map(([label, count, tone]) => (
          <li key={label} className={tone}>
            <strong>{count}</strong>
            {label}
          </li>
        ))}
      </ul>
    </Screen>
  );
}

const departments: [name: string, levels: number[], behind?: true][] = [
  ["Sales", [12, 30, 40, 18]],
  ["Finance", [18, 34, 36, 12]],
  ["HR", [22, 40, 30, 8]],
  ["Operations", [58, 30, 12, 0], true],
];

function SponsorScreen() {
  return (
    <Screen
      title="Ringkasan perusahaan"
      badge={
        <>
          <Download size={12} strokeWidth={2.25} />
          Export PDF
        </>
      }
    >
      <ul className="lms-stats">
        <li>
          Aktif minggu ini
          <strong>56%</strong>
        </li>
        <li>
          Rata-rata level
          <strong>1,2</strong>
        </li>
        <li>
          Departemen
          <strong>4</strong>
        </li>
      </ul>
      <ul className="lms-depts">
        {departments.map(([name, levels, behind]) => (
          <li key={name}>
            <span>{name}</span>
            <i>
              {levels.map((width, i) => (
                <i key={i} style={{ width: `${width}%` }} />
              ))}
            </i>
            {behind && (
              <em>
                <TriangleAlert size={12} strokeWidth={2.25} />
                Perlu dibantu
              </em>
            )}
          </li>
        ))}
      </ul>
      <p className="lms-key">
        <span>Level 0</span>
        <span>Level 1</span>
        <span>Level 2</span>
        <span>Level 3</span>
      </p>
    </Screen>
  );
}

const roles: {
  role: string;
  title: string;
  copy: string;
  points: [name: string, text: string][];
  screen: ReactNode;
  rapor?: true;
}[] = [
  {
    role: "Karyawan",
    title: "Tahu harus mengerjakan apa hari ini",
    copy: "Begitu masuk, yang muncul pertama adalah tugas berikutnya.",
    points: [
      ["Alur belajar", "pre-test, materi, lalu post-test di tiap chapter."],
      ["Latihan AI", "dimulai dari pekerjaan yang paling menyita waktu."],
      ["Level dan XP", "naik dari tugas yang selesai, ada leaderboard-nya."],
    ],
    screen: <EmployeeScreen />,
  },
  {
    role: "Champion",
    title: "Tahu siapa yang perlu dibantu",
    copy: "Champion adalah karyawan Anda yang mendampingi timnya. Yang bisa dilihat hanya anggota timnya sendiri.",
    points: [
      ["Review", "terima, atau kembalikan dengan catatan."],
      ["Status anggota", "kelihatan siapa yang mulai tertinggal."],
      ["Laporan tim", "mingguan dan bulanan, drafnya terisi otomatis."],
    ],
    screen: <ChampionScreen />,
  },
  {
    role: "HC dan Direksi",
    title: "Tahu departemen mana yang tertinggal",
    copy: "Semua departemen di satu halaman, tanpa minta rekap ke siapa pun.",
    points: [
      ["Aktif mingguan", "berapa persen karyawan yang aktif minggu ini."],
      ["Sebaran level", "per departemen, dari yang baru mulai."],
      ["Export PDF", "siap dibawa ke rapat."],
    ],
    screen: <SponsorScreen />,
    rapor: true,
  },
];

export default function LmsRolesBIZ() {
  return (
    <section className="band alt" id="peran" aria-labelledby="peran-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="peran-h">Satu LMS, tiga tampilan</h2>
          <p>Setiap orang hanya melihat yang ia perlukan.</p>
        </div>
        <div className="lms-roles">
          {roles.map(({ role, title, copy, points, screen, rapor }) => (
            <article key={role}>
              <div className="lms-role-txt">
                <p className="job-no">{role}</p>
                <h3>{title}</h3>
                <p>{copy}</p>
                <ul>
                  {points.map(([name, text]) => (
                    <li key={name}>
                      <b>{name}:</b> {text}
                    </li>
                  ))}
                </ul>
                {rapor && (
                  <AppButton
                    href={RAPOR_DEMO_PATH}
                    variant="outlineV2"
                    size="cta"
                    className="btn ghost"
                    trackPlacement="lms"
                    ctaId="rapor_demo_lms"
                  >
                    Buka contoh Rapor AI
                  </AppButton>
                )}
              </div>
              <div className="lms-role-art" aria-hidden="true">
                <div className="halftone" />
                {screen}
              </div>
            </article>
          ))}
        </div>
        <p className="muted small mt-5.5">
          Nama dan angka di gambar hanya contoh.
        </p>
      </div>
    </section>
  );
}
