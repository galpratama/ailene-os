"use client";

import {
  calculateBusinessCase,
  formatDemoNumber as num,
  type BusinessCaseInputs,
} from "@/lib/biz-rapor-demo";
import { getShortRupiahCurrency } from "@/lib/currency";
import { IconArrowRight, IconClock, IconInfoCircle } from "@tabler/icons-react";

export default function RaporBusinessCaseBIZ({
  input,
  onInput,
}: {
  input: BusinessCaseInputs;
  onInput: (input: BusinessCaseInputs) => void;
}) {
  const result = calculateBusinessCase(input);
  const fields = [
    {
      key: "before",
      label: "Sebelum AI",
      unit: "menit / tugas",
      min: 1,
      max: 480,
      step: 1,
    },
    {
      key: "after",
      label: "Setelah AI + review",
      unit: "menit / tugas",
      min: 0,
      max: 480,
      step: 1,
    },
    {
      key: "tasks",
      label: "Tugas per orang",
      unit: "per bulan",
      min: 1,
      max: 500,
      step: 1,
    },
    {
      key: "people",
      label: "Jumlah pengguna",
      unit: "orang",
      min: 1,
      max: 1000,
      step: 1,
    },
    {
      key: "realization",
      label: "Realisasi pemakaian",
      unit: "% dari potensi",
      min: 0,
      max: 100,
      step: 5,
    },
    {
      key: "rate",
      label: "Nilai satu jam kerja",
      unit: "Rp / jam",
      min: 0,
      max: 10000000,
      step: 10000,
    },
    {
      key: "monthlyCost",
      label: "Biaya tambahan",
      unit: "Rp / bulan",
      min: 0,
      max: 1000000000,
      step: 100000,
    },
    {
      key: "setupCost",
      label: "Biaya implementasi",
      unit: "Rp, satu kali",
      min: 0,
      max: 1000000000,
      step: 100000,
    },
  ] as const;
  const renderField = (field: (typeof fields)[number]) => (
    <div key={field.key}>
      <label htmlFor={`case-${field.key}`}>{field.label}</label>
      <input
        id={`case-${field.key}`}
        className="rapor-input"
        type="number"
        min={field.min}
        max={field.max}
        step={field.step}
        value={Number.isFinite(input[field.key]) ? input[field.key] : ""}
        onChange={(event) =>
          onInput({ ...input, [field.key]: event.target.valueAsNumber })
        }
      />
      <small>{field.unit}</small>
    </div>
  );
  return (
    <section
      id="business-case"
      className="rd-business"
      aria-labelledby="rapor-business-title"
    >
      <div className="rd-section-heading">
        <div>
          <h2 id="rapor-business-title">Hitung penghematan waktu</h2>
          <p className="rd-caption">
            Contoh Demo Day: draf memo rekonsiliasi Finance.
          </p>
        </div>
        <span className="rd-status">Simulasi</span>
      </div>
      <div className="rd-business-grid">
        <div className="rd-panel">
          <h3>Satu tugas, sebelum dan sesudah AI</h3>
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
            <IconArrowRight size={22} />
            <div>
              <span>Sesudah + review</span>
              <b>
                {Number.isFinite(input.after) ? num(input.after) : "—"}
                <small>menit</small>
              </b>
              <div>
                <i
                  style={{
                    width: `${Math.min(100, (input.after / (input.before || 1)) * 100) || 0}%`,
                  }}
                />
              </div>
            </div>
          </div>
          <div className="rd-workflow-fields">
            {fields.slice(0, 4).map(renderField)}
          </div>
          <details className="rd-details rd-cost-details">
            <summary>Ubah realisasi & asumsi biaya</summary>
            <div className="rd-workflow-fields">
              {fields.slice(4).map(renderField)}
            </div>
            <p>Angka biaya di sini hanya asumsi, bukan harga program Ailene.</p>
          </details>
        </div>
        <div>
          <section className="rd-benefit-card">
            <span className="rd-icon">
              <IconClock size={20} />
            </span>
            <h3>Potensi waktu dihemat</h3>
            <p className="rd-benefit-number" aria-live="polite">
              {result ? num(result.hours) : "—"}
              <span>jam / bulan</span>
            </p>
            {result ? (
              <div className="rd-formula">
                <span>
                  <b>{num(result.minutes)}</b>menit
                </span>
                <i>×</i>
                <span>
                  <b>{num(input.tasks)}</b>tugas
                </span>
                <i>×</i>
                <span>
                  <b>{num(input.people)}</b>orang
                </span>
                <i>÷ 60</i>
              </div>
            ) : (
              <p role="alert">
                Waktu setelah AI harus lebih kecil dari sebelumnya. Isi
                frekuensi dan pengguna dengan angka positif.
              </p>
            )}
            {result && input.realization !== 100 && (
              <p>Disesuaikan dengan realisasi {num(input.realization)}%.</p>
            )}
          </section>
          <dl className="rd-money-summary rd-panel">
            <div>
              <dt>Nilai waktu</dt>
              <dd>
                {result ? getShortRupiahCurrency(result.capacityValue) : "—"}
                <small>/ bulan</small>
              </dd>
            </div>
            <div>
              <dt>Biaya tambahan</dt>
              <dd>
                {getShortRupiahCurrency(
                  Number.isFinite(input.monthlyCost) ? input.monthlyCost : 0,
                )}
                <small>/ bulan</small>
              </dd>
            </div>
            <div>
              <dt>Hemat kas</dt>
              <dd className="rd-cash-note">Belum diukur</dd>
            </div>
          </dl>
          <p className="rd-finance-note">
            <IconInfoCircle size={17} />
            <span>
              Waktu yang kembali bisa dipakai untuk tugas lain. Rupiahnya belum
              berarti ada uang kas yang dihemat.
            </span>
          </p>
        </div>
      </div>
      <details className="rd-panel rd-details rd-business-detail">
        <summary>Lihat perhitungan lengkap & keputusan Demo Day</summary>
        <dl className="rd-calculation-list">
          <div>
            <dt>Rumus waktu</dt>
            <dd>
              (Sebelum − sesudah termasuk review) × tugas × orang ÷ 60 ×
              realisasi.
            </dd>
          </div>
          <div>
            <dt>Nilai kapasitas setelah biaya bulanan</dt>
            <dd>
              {result ? getShortRupiahCurrency(result.netCapacityValue) : "—"} /
              bulan
            </dd>
          </div>
          <div>
            <dt>Ekuivalen biaya implementasi</dt>
            <dd>
              {result?.capacityPaybackMonths !== null &&
              result?.capacityPaybackMonths !== undefined
                ? `${num(result.capacityPaybackMonths)} bulan`
                : "Belum tercapai"}
              . Ini perbandingan nilai kapasitas, bukan payback kas atau ROI
              keuangan.
            </dd>
          </div>
          <div>
            <dt>Keputusan contoh</dt>
            <dd>
              Uji satu siklus tutup buku. Lanjutkan jika mutu dan pemakaian
              stabil.
            </dd>
          </div>
          <div>
            <dt>Bukti berikutnya</dt>
            <dd>
              Frekuensi aktual, waktu review, tingkat kesalahan, biaya, dan
              pemakaian waktu yang kembali.
            </dd>
          </div>
        </dl>
      </details>
    </section>
  );
}
