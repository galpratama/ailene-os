"use client";

import AppButton from "@/components/buttons/AppButton";
import RaporStatusLabelBIZ from "@/components/labels/RaporStatusLabelBIZ";
import {
  buildDemoReport,
  formatDemoNumber as num,
  type DemoReview,
} from "@/lib/biz-rapor-demo";
import {
  IconArrowRight,
  IconArrowUpRight,
  IconCheck,
  IconClock,
  IconFileCheck,
  IconTarget,
  IconUsers,
} from "@tabler/icons-react";
import type { ReactNode } from "react";

export type RaporView =
  | "overview"
  | "divisions"
  | "evidence"
  | "business"
  | "method";
const shortAction: Record<string, string> = {
  Sales: "Bawa template penawaran ke satu tim lagi.",
  Finance: "Uji saat tutup buku berikutnya.",
  "Human Capital": "Tambahkan cek privasi ke setiap tugas.",
  Operations: "Jadwalkan dua sesi untuk shift malam.",
  Legal: "Selesaikan persetujuan aturan data.",
};

function Sparkline({ values }: { values: number[] }) {
  const min = Math.min(...values),
    max = Math.max(...values);
  const points = values.map(
    (value, i) =>
      `${4 + i * 29},${30 - ((value - min) / (max - min || 1)) * 23}`,
  );
  return (
    <svg viewBox="0 0 96 36" className="rd-spark" aria-hidden="true">
      <polyline
        points={points.join(" ")}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="91"
        cy={30 - ((values[3] - min) / (max - min || 1)) * 23}
        r="3"
        fill="currentColor"
      />
    </svg>
  );
}

function Stat({
  label,
  value,
  unit,
  caption,
  values,
  icon,
  accent,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  caption: string;
  values: number[];
  icon: ReactNode;
  accent?: boolean;
}) {
  return (
    <div className={`rd-stat ${accent ? "rd-stat-accent" : ""}`}>
      <div className="rd-stat-top">
        <span className="rd-icon">{icon}</span>
        <dt>{label}</dt>
      </div>
      <dd className="rd-stat-value">
        {value}
        <span>{unit}</span>
      </dd>
      <dd className="rd-stat-foot">
        <span>{caption}</span>
        <Sparkline values={values} />
      </dd>
    </div>
  );
}

function StatusRing({
  rows,
}: {
  rows: ReturnType<typeof buildDemoReport>["rows"];
}) {
  const counts = [
    rows.filter((r) => r.status === "ok").length,
    rows.filter((r) => r.status === "warn").length,
    rows.filter((r) => r.status === "risk").length,
  ];
  const circle = 2 * Math.PI * 44;
  const colors = [
    "var(--rapor-success)",
    "var(--rapor-gold)",
    "var(--rapor-danger)",
  ];
  let offset = 0;
  return (
    <figure className="rd-panel rd-health">
      <div className="rd-panel-heading">
        <h3>Kondisi divisi</h3>
        <span className="rd-caption">{rows.length} divisi</span>
      </div>
      <div className="rd-health-body">
        <svg
          viewBox="0 0 120 120"
          role="img"
          aria-label={`${counts[0]} sesuai target, ${counts[1]} perlu pendampingan, ${counts[2]} berisiko`}
        >
          <circle
            cx="60"
            cy="60"
            r="44"
            fill="none"
            stroke="var(--v2-paper-3)"
            strokeWidth="10"
          />
          {counts.map((count, i) => {
            const start = offset;
            offset += (count / rows.length) * circle;
            return (
              <circle
                key={i}
                cx="60"
                cy="60"
                r="44"
                fill="none"
                stroke={colors[i]}
                strokeWidth="10"
                strokeDasharray={`${Math.max(0, (count / rows.length) * circle - (count ? 3 : 0))} ${circle}`}
                strokeDashoffset={-start}
                transform="rotate(-90 60 60)"
              />
            );
          })}
          <text x="60" y="59" textAnchor="middle" className="rd-ring-value">
            {counts[0]}
            <tspan className="rd-ring-total">/{rows.length}</tspan>
          </text>
          <text x="60" y="77" textAnchor="middle" className="rd-ring-label">
            sesuai target
          </text>
        </svg>
        <ul>
          {["Sesuai target", "Perlu dibantu", "Berisiko"].map((label, i) => (
            <li key={label}>
              <span className="rd-dot" style={{ background: colors[i] }} />
              {label}
              <b>{counts[i]}</b>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}

function QuarterChart({
  quarter,
  division,
  approvedHours,
  onQuarter,
}: {
  quarter: number;
  division: string;
  approvedHours: number | null;
  onQuarter: (quarter: number) => void;
}) {
  const series = [0, 1, 2, 3].map(
    (q) => buildDemoReport(q, division, approvedHours).hours,
  );
  const max = Math.max(...series, 1);
  const coords = series.map((value, i) => ({
    x: 38 + i * 126,
    y: 127 - (value / max) * 90,
  }));
  return (
    <figure className="rd-panel rd-trend">
      <div className="rd-panel-heading">
        <h3>Jam dihemat, dari kuartal ke kuartal</h3>
        <span className="rd-caption">jam / bulan</span>
      </div>
      <svg
        viewBox="0 0 454 168"
        role="img"
        aria-label={series
          .map((v, i) => `Q${i + 1}: ${num(v)} jam per bulan`)
          .join("; ")}
      >
        {[37, 82, 127].map((y) => (
          <line
            key={y}
            x1="38"
            x2="416"
            y1={y}
            y2={y}
            stroke="var(--v2-rule)"
            strokeDasharray="3 5"
          />
        ))}
        <defs>
          <pattern
            id="rapor-column-hatch"
            width="5"
            height="5"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(35)"
          >
            <line
              x1="0"
              x2="0"
              y1="0"
              y2="5"
              stroke="var(--rapor-line)"
              strokeWidth="2"
            />
          </pattern>
        </defs>
        {coords.map((p, i) => (
          <g key={i}>
            <rect
              x={p.x - 20}
              y="30"
              width="40"
              height="97"
              rx="11"
              fill="url(#rapor-column-hatch)"
              opacity="0.5"
            />
            <rect
              x={p.x - 20}
              y={p.y}
              width="40"
              height={Math.max(2, 127 - p.y)}
              rx="10"
              fill={
                [
                  "var(--rapor-blue)",
                  "var(--rapor-blue)",
                  "var(--rapor-success)",
                  "var(--rapor-orange)",
                ][i]
              }
            />
            <text
              x={p.x}
              y={p.y - 12}
              textAnchor="middle"
              className="rd-chart-label"
            >
              {num(series[i])}
            </text>
            <text
              x={p.x}
              y="154"
              textAnchor="middle"
              className="rd-chart-quarter"
            >
              Q{i + 1}
            </text>
          </g>
        ))}
      </svg>
      <div className="rd-quarter-buttons" aria-label="Pilih titik kuartal">
        {series.map((value, i) => (
          <AppButton
            key={i}
            size="bare"
            variant="bare"
            aria-pressed={quarter === i}
            onClick={() => onQuarter(i)}
            className="rd-quarter-button"
          >
            Q{i + 1}
            <span>{num(value)}j</span>
          </AppButton>
        ))}
      </div>
      <figcaption className="rd-caption">
        Estimasi bulanan pada tiap kuartal, bukan jumlah kumulatif.
      </figcaption>
    </figure>
  );
}

export default function RaporSponsorBIZ({
  quarter,
  division,
  approvedHours,
  onDivision,
  onQuarter,
  view,
  onView,
  onTry,
  status,
}: {
  quarter: number;
  division: string;
  approvedHours: number | null;
  onDivision: (division: string) => void;
  onQuarter: (quarter: number) => void;
  view: RaporView;
  onView: (view: RaporView) => void;
  onTry: () => void;
  status: DemoReview;
}) {
  const report = buildDemoReport(quarter, division, approvedHours);
  const previous = quarter > 0 ? buildDemoReport(quarter - 1, division) : null;
  const delta = previous ? report.hours - previous.hours : null;
  const history = [0, 1, 2, 3].map((q) =>
    buildDemoReport(q, division, approvedHours),
  );
  const focus = report.rows
    .filter((r) => r.status !== "ok")
    .sort(
      (a, b) => (a.status === "risk" ? 0 : 1) - (b.status === "risk" ? 0 : 1),
    );
  const actions = [...report.rows].sort(
    (a, b) =>
      (a.status === "risk" ? 0 : a.status === "warn" ? 1 : 2) -
      (b.status === "risk" ? 0 : b.status === "warn" ? 1 : 2),
  );
  return (
    <>
      <section
        id="ringkasan"
        data-active={view === "overview"}
        className="rapor-view"
        aria-label="Ringkasan rapor"
      >
        <div className="rd-overview-grid">
          <div className="rd-main-column">
            <dl className="rd-stats">
              <Stat
                label="Jam dihemat"
                value={num(report.hours)}
                unit="/ bulan"
                caption={
                  delta === null
                    ? "Periode awal"
                    : `${delta >= 0 ? "+" : ""}${num(delta)}j dari Q${quarter}`
                }
                values={history.map((p) => p.hours)}
                icon={<IconClock size={17} />}
                accent
              />
              <Stat
                label="Aktif pakai AI"
                value={report.active}
                unit="%"
                caption="Rata-rata per divisi"
                values={history.map((p) => p.active ?? 0)}
                icon={<IconUsers size={17} />}
              />
              <Stat
                label="Skor kesiapan"
                value={report.score}
                unit="/ 100"
                caption="Ailene Score"
                values={history.map((p) => p.score ?? 0)}
                icon={<IconTarget size={17} />}
              />
              <Stat
                label="Pekerjaan tervalidasi"
                value={report.cases}
                caption="Use case yang sudah dicek"
                values={history.map((p) => p.cases)}
                icon={<IconFileCheck size={17} />}
              />
            </dl>
            <section
              className="rd-panel rd-division-bars"
              aria-labelledby="division-bars-title"
            >
              <div className="rd-panel-heading">
                <div>
                  <h3 id="division-bars-title">
                    Divisi mana yang paling banyak menghemat waktu?
                  </h3>
                  <p className="rd-caption">
                    Jam per bulan · klik untuk melihat divisi
                  </p>
                </div>
                <AppButton
                  variant="bare"
                  size="bare"
                  className="rd-small-link"
                  onClick={() => onView("divisions")}
                >
                  Rincian <IconArrowUpRight size={14} />
                </AppButton>
              </div>
              <div className="rd-bars">
                {report.rows.map((row) => (
                  <AppButton
                    key={row.name}
                    variant="bare"
                    size="bare"
                    className="rd-bar-row"
                    onClick={() => {
                      onDivision(row.name);
                      onView("divisions");
                    }}
                  >
                    <span className="rd-bar-label">{row.name}</span>
                    <span className="rd-bar-track">
                      <span
                        className="rd-bar-fill"
                        style={{
                          width: `${(row.hours / Math.max(...report.rows.map((r) => r.hours), 1)) * 100}%`,
                        }}
                      />
                    </span>
                    <span className="rd-bar-value">
                      {num(row.hours)} <small>jam</small>
                    </span>
                    <IconArrowUpRight size={13} className="rd-bar-arrow" />
                  </AppButton>
                ))}
              </div>
              <p className="rd-panel-note">
                <IconCheck size={14} /> Dihitung setelah hasil kerja diperiksa
                champion.
              </p>
            </section>
            <QuarterChart
              quarter={quarter}
              division={division}
              approvedHours={approvedHours}
              onQuarter={onQuarter}
            />
          </div>
          <aside className="rd-right-column" aria-label="Kondisi dan tindakan">
            <section className="rd-person-card">
              <span className="rd-person-avatar">HC</span>
              <div>
                <h3>Head of HC</h3>
                <span>Sponsor program</span>
              </div>
              <span className="rd-person-star" aria-hidden="true">
                ✦
              </span>
            </section>
            <StatusRing rows={report.rows} />
            <section className="rd-panel rd-attention">
              <div className="rd-panel-heading">
                <h3>
                  {focus.length ? "Perlu perhatian" : "Langkah berikutnya"}
                </h3>
                <span className="rd-count">{focus.length || 1}</span>
              </div>
              <div className="rd-attention-list">
                {(focus.length ? focus : report.rows.slice(0, 1)).map((row) => (
                  <div key={row.name} className="rd-action">
                    <div className="rd-action-title">
                      <span className="rd-avatar">
                        {row.name.slice(0, 2).toUpperCase()}
                      </span>
                      <b>{row.name}</b>
                      <span className="rd-caption">
                        {quarter === 3 ? row.due : `Q${quarter + 1}`}
                      </span>
                    </div>
                    <p>
                      {quarter === 3
                        ? shortAction[row.name]
                        : `Tinjau kesiapan ${row.score}/100 dan pemakaian ${row.active}%.`}
                    </p>
                    <span className="rd-caption">{row.owner}</span>
                  </div>
                ))}
              </div>
              <AppButton
                variant="bare"
                size="bare"
                className="rd-small-link"
                onClick={() => onView("divisions")}
              >
                Lihat rencana divisi <IconArrowRight size={14} />
              </AppButton>
            </section>
            <section className="rd-try-card">
              <span className="rd-kicker">Coba satu pekerjaan</span>
              <h3>45 menit → 25 menit</h3>
              <p>Lihat cara penghematan masuk ke rapor.</p>
              <AppButton variant="forestV2" size="sm" onClick={onTry}>
                {status === "pending"
                  ? "Periksa tugas masuk"
                  : status === "approved"
                    ? "Lihat tugas disetujui"
                    : "Coba alur peserta"}
                <IconArrowRight size={15} />
              </AppButton>
            </section>
          </aside>
        </div>
        <p className="rd-footnote">
          Contoh sintetis. Jam dihemat adalah kapasitas waktu, bukan penghematan
          kas.
        </p>
      </section>

      <section
        id="per-divisi"
        data-active={view === "divisions"}
        className="rapor-view"
        aria-labelledby="division-detail-title"
      >
        <div className="rd-section-heading">
          <div>
            <h2 id="division-detail-title">Progres setiap divisi</h2>
            <p className="rd-caption">
              Skor awal dibanding Q{quarter + 1} · klik nama untuk memfilter
            </p>
          </div>
          {division !== "all" && (
            <AppButton
              size="sm"
              variant="outlineV2"
              onClick={() => onDivision("all")}
            >
              Semua divisi
            </AppButton>
          )}
        </div>
        <div
          className="rd-panel rd-detail-table"
          tabIndex={0}
          role="region"
          aria-label="Tabel progres divisi"
        >
          <table>
            <thead>
              <tr>
                {[
                  "Divisi",
                  "Kesiapan awal → kini",
                  "Aktif",
                  "Pekerjaan",
                  "Jam/bln",
                  "Kondisi",
                ].map((heading) => (
                  <th key={heading} scope="col">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {report.rows.map((row) => (
                <tr key={row.name}>
                  <th scope="row">
                    <AppButton
                      variant="bare"
                      size="bare"
                      className="rd-small-link"
                      onClick={() => onDivision(row.name)}
                    >
                      {row.name}
                      <IconArrowUpRight size={13} />
                    </AppButton>
                  </th>
                  <td>
                    <div className="rd-score-comparison">
                      <span>{row.baseline}</span>
                      <span className="rd-score-track">
                        <i style={{ width: `${row.score}%` }} />
                        <em style={{ left: `${row.baseline}%` }} />
                      </span>
                      <b>{row.score}</b>
                    </div>
                  </td>
                  <td>{row.active}%</td>
                  <td>{row.cases}</td>
                  <td>
                    <b>{num(row.hours)}</b>
                  </td>
                  <td>
                    <RaporStatusLabelBIZ status={row.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3 className="rd-subheading">Yang dikerjakan berikutnya</h3>
        <div className="rd-action-grid">
          {actions.map((row) => (
            <article key={row.name} className="rd-panel">
              <div className="rd-panel-heading">
                <span className="rd-action-title">
                  <span className="rd-avatar">
                    {row.name.slice(0, 2).toUpperCase()}
                  </span>
                  <h3>{row.name}</h3>
                </span>
                <RaporStatusLabelBIZ status={row.status} />
              </div>
              <p className="rd-action-copy">
                {quarter === 3
                  ? shortAction[row.name]
                  : `Tinjau hasil Q${quarter + 1} sebelum menentukan langkah berikutnya.`}
              </p>
              <p className="rd-caption">
                {row.owner} · {quarter === 3 ? row.due : `Q${quarter + 1}`}
              </p>
              <details className="rd-details">
                <summary>Catatan & ukuran selesai</summary>
                <p>
                  {quarter === 3
                    ? row.finding
                    : `Aktif ${row.active}% · kesiapan ${row.score}/100.`}
                </p>
                {quarter === 3 && (
                  <p>
                    <b>Selesai jika:</b> {row.goal}
                  </p>
                )}
              </details>
            </article>
          ))}
        </div>
        <p className="rd-footnote">
          Aktif dan kesiapan dirata-ratakan per divisi. Status juga
          mempertimbangkan hambatan kerja.
        </p>
      </section>

      <section
        id="bukti-kerja"
        data-active={view === "evidence"}
        className="rapor-view"
        aria-labelledby="evidence-title"
      >
        <div className="rd-section-heading">
          <div>
            <h2 id="evidence-title">Pekerjaan yang masuk rapor</h2>
            <p className="rd-caption">
              Setiap pekerjaan punya bukti dan pemeriksa.
            </p>
          </div>
          <AppButton variant="forestV2" size="sm" onClick={onTry}>
            Coba kirim tugas <IconArrowRight size={15} />
          </AppButton>
        </div>
        <div className="rd-evidence-flow">
          {[
            "Assessment",
            "Kirim hasil kerja",
            "Dicek champion",
            "Masuk rapor",
          ].map((label, i) => (
            <div key={label}>
              <span>{i + 1}</span>
              <b>{label}</b>
              {i < 3 && <IconArrowRight size={15} />}
            </div>
          ))}
        </div>
        <div className="rd-action-grid">
          {report.rows.map((row) => (
            <article className="rd-panel" key={row.name}>
              <div className="rd-panel-heading">
                <h3>{row.name}</h3>
                <span className="rd-verified">
                  <IconCheck size={13} />
                  {row.cases} tervalidasi
                </span>
              </div>
              <h4 className="rd-evidence-name">{row.evidence}</h4>
              <div className="rd-evidence-footer">
                <span className="rd-avatar">CH</span>
                <span>
                  <b>{row.champion}</b>
                  <small>Pemeriksa hasil kerja</small>
                </span>
                <strong>
                  {num(row.hours)}
                  <small>jam / bulan</small>
                </strong>
              </div>
              <details className="rd-details">
                <summary>Apa yang diperiksa?</summary>
                <ul>
                  <li>Waktu sebelum dan sesudah, termasuk review manusia.</li>
                  <li>Contoh hasil kerja yang sudah disamarkan.</li>
                  <li>Frekuensi dan pengguna, tanpa hitung ganda.</li>
                  <li>Alat dan data sesuai kebijakan.</li>
                </ul>
              </details>
            </article>
          ))}
        </div>
        <p className="rd-footnote">
          Semua deskripsi bukti sintetis. Tidak ada dokumen klien.
        </p>
      </section>
    </>
  );
}
