"use client";

import AppButton from "@/components/buttons/AppButton";
import {
  calculateBusinessCase,
  formatDemoNumber as num,
  type BusinessCaseInputs,
  type DemoReview,
  type DemoRole,
} from "@/lib/biz-rapor-demo";
import {
  IconArrowRight,
  IconCheck,
  IconClipboardCheck,
  IconFileText,
  IconSend,
  IconShieldCheck,
} from "@tabler/icons-react";
import { useState } from "react";

const pillars = [
  ["AI Foundation", 2, 3.5],
  ["Tool Fluency", 2.5, 4],
  ["AI Habit", 1.5, 3.5],
  ["Prompting Quality", 2, 3.8],
  ["Use Case Diversity", 1, 3.2],
  ["Agentic Capabilities", 0.5, 2.7],
] as const;
const checks = [
  [
    "baseline",
    "Waktu bisa dibandingkan",
    "Tugas setara; waktu sesudah sudah termasuk review.",
  ],
  [
    "quality",
    "Hasil memenuhi standar",
    "Angka dan sumber memo sudah diperiksa.",
  ],
  [
    "privacy",
    "Data & alat aman",
    "Data disamarkan, alat disetujui perusahaan.",
  ],
  [
    "scope",
    "Cakupan tidak dihitung dua kali",
    "Frekuensi, pengguna, dan pekerjaan berbeda dari rapor dasar.",
  ],
] as const;
const statusLabels: Record<DemoReview, string> = {
  draft: "Draf",
  pending: "Menunggu pemeriksaan",
  revision: "Perlu diperbaiki",
  approved: "Disetujui",
};

export default function RaporWorkflowBIZ({
  role,
  input,
  status,
  onInput,
  onStatus,
  onRole,
}: {
  role: "student" | "champion";
  input: BusinessCaseInputs;
  status: DemoReview;
  onInput: (input: BusinessCaseInputs) => void;
  onStatus: (status: DemoReview) => void;
  onRole: (role: DemoRole) => void;
}) {
  const [checked, setChecked] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const result = calculateBusinessCase(input);
  const canReview = status === "pending";
  const fields = [
    { key: "before", label: "Sebelum AI", unit: "menit / tugas", max: 480 },
    {
      key: "after",
      label: "Sesudah AI + review",
      unit: "menit / tugas",
      max: 480,
    },
    { key: "tasks", label: "Tugas per orang", unit: "per bulan", max: 500 },
    { key: "people", label: "Pengguna", unit: "orang", max: 1000 },
  ] as const;
  return (
    <div className="rd-workflow">
      {role === "student" && (
        <section
          className="rd-learning-grid"
          aria-labelledby="student-assessment-title"
        >
          <div className="rd-learning-profile">
            <span className="rd-profile">P17</span>
            <h2>Peserta 17</h2>
            <p>Finance · profil contoh</p>
            <div className="rd-learning-score">
              <svg
                viewBox="0 0 120 120"
                role="img"
                aria-label="Skor rata-rata enam pilar naik dari 1,6 menjadi 3,5 dari 5"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="48"
                  fill="none"
                  stroke="var(--v2-green-soft)"
                  strokeWidth="7"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="48"
                  fill="none"
                  stroke="var(--v2-green)"
                  strokeWidth="7"
                  strokeDasharray="208 302"
                  transform="rotate(-90 60 60)"
                  strokeLinecap="round"
                />
                <text
                  x="60"
                  y="61"
                  textAnchor="middle"
                  className="rd-ring-value"
                >
                  3,5
                </text>
                <text
                  x="60"
                  y="79"
                  textAnchor="middle"
                  className="rd-ring-label"
                >
                  dari 5
                </text>
              </svg>
            </div>
            <b>Naik dari 1,6</b>
            <span>Rata-rata enam pilar</span>
          </div>
          <div className="rd-panel">
            <div className="rd-panel-heading">
              <h2 id="student-assessment-title">Perkembangan kemampuan</h2>
              <span className="rd-caption">skala 0–5</span>
            </div>
            <div className="rd-pillar-legend">
              <span>
                <i />
                Awal
              </span>
              <span>
                <i />
                Sekarang
              </span>
            </div>
            <dl className="rd-pillars">
              {pillars.map(([name, before, after]) => (
                <div key={name}>
                  <dt>
                    {name}
                    <span>
                      {num(before)} → <b>{num(after)}</b>
                    </span>
                  </dt>
                  <dd>
                    <div>
                      <i style={{ width: `${before * 20}%` }} />
                    </div>
                    <div>
                      <i style={{ width: `${after * 20}%` }} />
                    </div>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}
      <div className="rd-evidence-flow">
        {["Catat waktu", "Kirim hasil", "Dicek champion", "Masuk rapor"].map(
          (label, i) => {
            const done =
              status === "approved" || (status === "pending" && i < 2);
            return (
              <div key={label} data-done={done}>
                <span>{done ? <IconCheck size={13} /> : i + 1}</span>
                <b>{label}</b>
                {i < 3 && <IconArrowRight size={15} />}
              </div>
            );
          },
        )}
      </div>
      <div className="rd-workflow-grid">
        <section className="rd-panel rd-submission">
          <div className="rd-panel-heading">
            <span className="rd-file-icon">
              <IconFileText size={24} />
            </span>
            <span className="rd-status" data-status={status}>
              {statusLabels[status]}
            </span>
          </div>
          <p className="rd-kicker">Finance · DEMO-FIN-017</p>
          <h2>Draf memo rekonsiliasi</h2>
          <p className="rd-caption">
            AI membuat draf. Tim Finance memeriksa angka dan menyetujui
            hasilnya.
          </p>
          <div className="rd-time-comparison">
            <div>
              <span>Sebelum</span>
              <b>
                {Number.isFinite(input.before) ? num(input.before) : "—"}
                <small>menit</small>
              </b>
              <div>
                <i style={{ width: "100%" }} />
              </div>
            </div>
            <IconArrowRight size={20} />
            <div>
              <span>Sesudah + review</span>
              <b>
                {Number.isFinite(input.after) ? num(input.after) : "—"}
                <small>menit</small>
              </b>
              <div>
                <i
                  style={{
                    width: `${Math.min(100, Math.max(0, (input.after / (input.before || 1)) * 100)) || 0}%`,
                  }}
                />
              </div>
            </div>
          </div>
          <details className="rd-details">
            <summary>Lihat contoh bukti</summary>
            <ul>
              <li>Baseline: rata-rata waktu 5 memo sejenis.</li>
              <li>Sesudah: 5 memo AI, termasuk cek dan koreksi.</li>
              <li>Data disamarkan dan memakai alat perusahaan.</li>
            </ul>
            <p>Bukti di sini berupa contoh, tanpa unggahan file klien.</p>
          </details>
          {role === "student" ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!result) {
                  setError(
                    "Cek angka waktunya. Sesudah AI harus lebih cepat dari sebelumnya.",
                  );
                  return;
                }
                setChecked([]);
                setNote("");
                onStatus("pending");
                onRole("champion");
              }}
            >
              <div className="rd-workflow-fields">
                {fields.map((field) => (
                  <div key={field.key}>
                    <label htmlFor={`workflow-${field.key}`}>
                      {field.label}
                    </label>
                    <input
                      id={`workflow-${field.key}`}
                      type="number"
                      required
                      min={field.key === "after" ? 0 : 1}
                      max={field.max}
                      step="1"
                      value={
                        Number.isFinite(input[field.key])
                          ? input[field.key]
                          : ""
                      }
                      onChange={(event) => {
                        onInput({
                          ...input,
                          [field.key]: event.target.valueAsNumber,
                        });
                        setError("");
                      }}
                      className="rapor-input"
                    />
                    <small>{field.unit}</small>
                  </div>
                ))}
              </div>
              {error && (
                <p role="alert" className="rd-error">
                  {error}
                </p>
              )}
              {status === "revision" && note && (
                <p role="status" className="rd-feedback">
                  <b>Catatan champion:</b> {note}
                </p>
              )}
              <AppButton
                type="submit"
                variant="forestV2"
                size="cta"
                disabled={
                  !result || status === "pending" || status === "approved"
                }
                className="rd-submit-button"
              >
                <IconSend size={17} />
                {status === "approved"
                  ? "Sudah disetujui"
                  : status === "pending"
                    ? "Menunggu pemeriksaan"
                    : "Kirim ke champion"}
              </AppButton>
            </form>
          ) : (
            <dl className="rd-review-scope">
              <div>
                <dt>Tugas / orang / bulan</dt>
                <dd>{num(input.tasks)}</dd>
              </div>
              <div>
                <dt>Pengguna</dt>
                <dd>{num(input.people)} orang</dd>
              </div>
            </dl>
          )}
        </section>
        <aside className="rd-workflow-side">
          <section className="rd-benefit-card">
            <span className="rd-icon">
              <IconClipboardCheck size={20} />
            </span>
            <h3>Waktu yang bisa dihemat</h3>
            <p className="rd-benefit-number">
              {result ? num(result.hours) : "—"}
              <span>jam / bulan</span>
            </p>
            <p>
              {status === "approved"
                ? "Sudah ditambahkan ke contoh Q4 Finance."
                : "Belum masuk rapor. Champion perlu memeriksa hasilnya dulu."}
            </p>
          </section>
          {role === "champion" ? (
            <section className="rd-panel rd-review">
              <div className="rd-panel-heading">
                <h3>Cek sebelum menyetujui</h3>
                <IconShieldCheck size={18} />
              </div>
              {!canReview && (
                <p className="rd-caption">
                  {status === "approved"
                    ? "Tugas ini sudah disetujui."
                    : "Kirim tugas dari tampilan peserta untuk mencoba pemeriksaan."}
                </p>
              )}
              <div className="rd-checks">
                {checks.map(([key, title, copy]) => (
                  <label key={key}>
                    <input
                      type="checkbox"
                      checked={checked.includes(key)}
                      disabled={!canReview}
                      onChange={(e) =>
                        setChecked((old) =>
                          e.target.checked
                            ? [...old, key]
                            : old.filter((value) => value !== key),
                        )
                      }
                    />
                    <span>
                      <b>{title}</b>
                      <small>{copy}</small>
                    </span>
                  </label>
                ))}
              </div>
              <label htmlFor="champion-note" className="rd-note-label">
                Catatan review <small>Wajib untuk mengembalikan tugas</small>
              </label>
              <textarea
                id="champion-note"
                rows={2}
                maxLength={500}
                value={note}
                disabled={!canReview}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Apa yang perlu diperbaiki?"
                className="rapor-input"
              />
              <div className="rd-review-actions">
                <AppButton
                  variant="forestV2"
                  size="cta"
                  disabled={
                    !canReview || checked.length !== checks.length || !result
                  }
                  onClick={() => {
                    onStatus("approved");
                    onRole("sponsor");
                  }}
                >
                  Setujui & lihat rapor <IconCheck size={16} />
                </AppButton>
                <AppButton
                  variant="outlineV2"
                  size="sm"
                  disabled={!canReview || !note.trim()}
                  onClick={() => {
                    onStatus("revision");
                    setChecked([]);
                    onRole("student");
                  }}
                >
                  Kembalikan untuk revisi
                </AppButton>
              </div>
              {!canReview && (
                <AppButton
                  variant="bare"
                  size="bare"
                  className="rd-small-link"
                  onClick={() =>
                    onRole(status === "approved" ? "sponsor" : "student")
                  }
                >
                  {status === "approved" ? "Lihat rapor" : "Buka tugas peserta"}
                  <IconArrowRight size={14} />
                </AppButton>
              )}
            </section>
          ) : (
            <section className="rd-panel rd-student-next">
              <span className="rd-kicker">Langkah berikutnya</span>
              <h3>Sudah selesai praktik?</h3>
              <p className="rd-caption">
                Catat waktu, frekuensi, dan jumlah pengguna. Champion akan
                mengecek apakah hitungannya masuk akal.
              </p>
              <p className="rd-footnote">
                Mengubah angka membatalkan persetujuan sebelumnya.
              </p>
            </section>
          )}
        </aside>
      </div>
      <p className="rd-footnote">
        Simulasi publik dengan data sintetis. Tidak ada tugas yang dikirim ke
        LMS produksi.
      </p>
    </div>
  );
}
