"use client";

import AppButton from "@/components/buttons/AppButton";
import RaporStatusLabelBIZ from "@/components/labels/RaporStatusLabelBIZ";
import { prefersReducedMotion } from "@/hooks/useScrollFrame";
import { formatId, raporDivisions, raporQuarters } from "@/lib/biz-home-v2";
import { IconSearch } from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";

const LAST = raporQuarters.length - 1;
type Totals = { active: number; ready: number; hours: number };
const totalsOf = (index: number): Totals => {
  const { active, ready, hours } = raporQuarters[index];
  return { active, ready, hours };
};

const rituals: [when: string, what: string, detail: string][] = [
  ["Awal", "Ailene Score", "Kesiapan AI perusahaan diukur, 0 sampai 100."],
  [
    "Selama program",
    "Champion",
    "Satu karyawan membimbing setiap 15 rekan di divisinya.",
  ],
  [
    "Minggu 10",
    "Demo Day",
    "Tim presentasi ke Direksi, lalu kesiapan diukur ulang.",
  ],
  [
    "Setiap kuartal",
    "Rapor AI",
    "Satu halaman per divisi, formatnya selalu sama.",
  ],
];

export default function HomeRaporBIZ() {
  const [quarter, setQuarter] = useState(LAST);
  const [shown, setShown] = useState<Totals>(totalsOf(LAST));
  const shownRef = useRef(shown);
  const boardRef = useRef<HTMLDivElement>(null);
  const touchedRef = useRef(false);

  // Counts the KPIs to the new quarter instead of jumping.
  const goTo = (index: number, animate: boolean) => {
    setQuarter(index);
    const target = totalsOf(index);
    if (!animate) {
      shownRef.current = target;
      setShown(target);
      return;
    }
    const from = shownRef.current;
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / 900);
      const e = 1 - Math.pow(1 - p, 4);
      const next = {
        active: from.active + (target.active - from.active) * e,
        ready: from.ready + (target.ready - from.ready) * e,
        hours: from.hours + (target.hours - from.hours) * e,
      };
      shownRef.current = next;
      setShown(next);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // Starts at Q1 and plays through to Q4 once the board is on screen, until the visitor picks a quarter.
  useEffect(() => {
    const board = boardRef.current;
    if (!board || prefersReducedMotion()) return;
    let timer = 0;
    const reset = requestAnimationFrame(() => goTo(0, false));
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        let index = 0;
        const next = () => {
          if (touchedRef.current || index >= LAST) return;
          index += 1;
          goTo(index, true);
          timer = window.setTimeout(next, 1500);
        };
        timer = window.setTimeout(next, 700);
      },
      { threshold: 0.4 },
    );
    observer.observe(board);
    return () => {
      cancelAnimationFrame(reset);
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  const pick = (index: number) => {
    touchedRef.current = true;
    goTo(index, !prefersReducedMotion());
  };

  const kpis: [label: string, value: number, unit: string][] = [
    ["Aktif mingguan", shown.active, "%"],
    ["Ailene Score rata-rata", shown.ready, "/ 100"],
    ["Jam dihemat, terverifikasi", shown.hours, "jam / bulan"],
  ];

  return (
    <section className="band alt" id="rapor" aria-labelledby="home-rapor-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="home-rapor-h">Direksi tanya hasil AI. Anda tunjukkan ini.</h2>
          <p>
            Satu halaman per divisi, hijau, kuning, atau merah. Pilih kuartal
            untuk melihat perubahannya.
          </p>
        </div>
        <div className="rapor-stage">
          <div className="halftone" aria-hidden="true" />
          <div className="rapor-win" ref={boardRef}>
            <div className="rapor-head">
              <b id="home-rapor-title">Rapor AI</b>
              <span>Perusahaan Anda</span>
              <em>Contoh</em>
              <div role="tablist" aria-label="Pilih kuartal">
                {raporQuarters.map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    role="tab"
                    id={`rapor-q${index + 1}`}
                    aria-selected={quarter === index}
                    aria-controls="rapor-panel"
                    tabIndex={quarter === index ? 0 : -1}
                    onClick={() => pick(index)}
                    onKeyDown={(event) => {
                      const step =
                        event.key === "ArrowRight"
                          ? 1
                          : event.key === "ArrowLeft"
                            ? -1
                            : 0;
                      if (!step) return;
                      event.preventDefault();
                      const next = Math.min(LAST, Math.max(0, index + step));
                      (
                        event.currentTarget.parentElement?.children[next] as
                          HTMLElement | undefined
                      )?.focus();
                      pick(next);
                    }}
                  >
                    Q{index + 1}
                  </button>
                ))}
              </div>
            </div>
            <div
              className="rapor-body"
              role="tabpanel"
              id="rapor-panel"
              aria-labelledby={`rapor-q${quarter + 1}`}
            >
              <dl>
                {kpis.map(([label, value, unit]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>
                      {formatId(value)} <small>{unit}</small>
                    </dd>
                  </div>
                ))}
              </dl>
              <table aria-labelledby="home-rapor-title">
                <thead>
                  <tr>
                    <th scope="col">Divisi</th>
                    <th scope="col">
                      Aktif <span>mingguan</span>
                    </th>
                    <th scope="col">Kesiapan</th>
                    <th scope="col">Use case</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {raporQuarters[quarter].rows.map(
                    ([active, ready, useCases, status], index) => (
                      <tr key={raporDivisions[index]}>
                        <th scope="row">{raporDivisions[index]}</th>
                        <td>
                          <i aria-hidden="true">
                            <i style={{ width: `${active}%` }} />
                          </i>
                          {active}%
                        </td>
                        <td>{ready}</td>
                        <td>{useCases}</td>
                        <td>
                          <RaporStatusLabelBIZ status={status} />
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          </div>
          <div
            className={`win-note ${quarter === LAST ? "" : "off"}`}
            aria-hidden={quarter !== LAST}
          >
            <b>
              <IconSearch size={15} stroke={2} aria-hidden="true" />
              Kenapa Operations masih kuning?
            </b>
            Laporan shift sudah otomatis, tapi shift malam belum ikut lab.
          </div>
        </div>
        <ol className="rapor-steps">
          {rituals.map(([when, what, detail]) => (
            <li key={what}>
              <span>{when}</span>
              <h3>{what}</h3>
              <p>{detail}</p>
            </li>
          ))}
        </ol>
        <div className="rapor-foot">
          <AppButton
            href="/rapor-ai"
            variant="outlineV2"
            size="cta"
            className="btn ghost"
          >
            Coba demo Rapor AI
          </AppButton>
          <p className="muted small">
            Angka di papan ini ilustrasi, bukan hasil klien.
          </p>
        </div>
      </div>
    </section>
  );
}
