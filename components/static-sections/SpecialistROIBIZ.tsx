"use client";

import AppButton from "@/components/buttons/AppButton";
import AppRange from "@/components/fields/AppRange";
import type { SpecialistContent } from "@/lib/biz-specialist";
import { useState } from "react";

// Indonesian overtime rules price one hour at 1/173 of the monthly salary.
const HOURS_PER_MONTH = 173;
const number = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

export default function SpecialistROIBIZ({
  slug,
  team,
  start,
}: {
  slug: string;
  team: string;
  start: SpecialistContent["roi"];
}) {
  const [people, setPeople] = useState(start.people);
  const [hours, setHours] = useState(start.hoursValue);
  const [salary, setSalary] = useState(start.salary);
  const [saving, setSaving] = useState(25);
  const saved = (people * hours * 12 * saving) / 100;
  const value = (saved * salary) / HOURS_PER_MONTH;

  return (
    <section className="band alt" aria-labelledby="roi-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="roi-h">Berapa nilai waktu yang bisa kembali?</h2>
          <p>
            Geser sesuai kondisi tim Anda. Semua angka awalnya contoh, termasuk
            asumsi hematnya.
          </p>
        </div>
        <div className="roi">
          <div className="roi-form">
            <AppRange
              label={`Jumlah orang di ${team}`}
              value={people}
              display={`${people} orang`}
              min={1}
              max={50}
              onChange={setPeople}
            />
            <AppRange
              label={start.hours}
              value={hours}
              display={`${hours} jam/bulan`}
              min={4}
              max={80}
              step={2}
              onChange={setHours}
            />
            <AppRange
              label="Rata-rata gaji per orang"
              value={salary}
              display={`Rp${salary} juta/bulan`}
              min={5}
              max={100}
              onChange={setSalary}
            />
            <AppRange
              label="Asumsi waktu yang bisa dihemat"
              value={saving}
              display={`${saving}%`}
              min={5}
              max={50}
              step={5}
              onChange={setSaving}
            />
          </div>
          <div className="roi-out">
            <div className="halftone" aria-hidden="true" />
            <p>Waktu yang kembali per tahun</p>
            <strong>{number.format(saved)} jam</strong>
            <dl>
              <div>
                <dt>Setara hari kerja</dt>
                <dd>{number.format(saved / 8)} hari</dd>
              </div>
              <div>
                <dt>Nilai waktunya</dt>
                <dd>Rp{number.format(value)} juta</dd>
              </div>
            </dl>
            <AppButton
              href="#konsultasi"
              variant="lime"
              size="cta"
              className="btn lime"
              ctaId={`div_${slug}_roi_konsultasi`}
            >
              Hitung pakai data tim saya
            </AppButton>
          </div>
        </div>
        <p className="muted small mt-5.5">
          Cara hitung: orang × jam × 12 bulan × asumsi hemat. Nilai rupiahnya
          memakai upah per jam 1/173 gaji sebulan. Ini nilai waktu kerja, bukan
          uang kas yang langsung dihemat, dan belum dikurangi biaya program.
        </p>
      </div>
    </section>
  );
}
