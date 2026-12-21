"use client";

import "@/app/biz-rapor.css";
import AppButton from "@/components/buttons/AppButton";
import ShellV2BIZ from "@/components/elements/ShellV2BIZ";
import RaporBusinessCaseBIZ from "@/components/static-sections/RaporBusinessCaseBIZ";
import RaporSponsorBIZ, {
  type RaporView,
} from "@/components/static-sections/RaporSponsorBIZ";
import RaporWorkflowBIZ from "@/components/static-sections/RaporWorkflowBIZ";
import { raporDivisions } from "@/lib/biz-home-v2";
import {
  calculateBusinessCase,
  INITIAL_BUSINESS_CASE,
  RAPOR_QUARTERS,
  reportCsv,
  type BusinessCaseInputs,
  type DemoReview,
  type DemoRole,
} from "@/lib/biz-rapor-demo";
import { prefersReducedMotion } from "@/hooks/useScrollFrame";
import { pushGTMEvent } from "@/lib/gtm";
import {
  IconArrowDown,
  IconArrowRight,
  IconArrowUpRight,
  IconCalculator,
  IconChartBar,
  IconClipboardCheck,
  IconDownload,
  IconFileCheck,
  IconHelpCircle,
  IconLayoutDashboard,
  IconPlayerPause,
  IconPlayerPlay,
  IconPrinter,
  IconRefresh,
  IconSchool,
  IconShieldCheck,
  IconUsers,
} from "@tabler/icons-react";
import {
  type CSSProperties,
  type SyntheticEvent,
  useEffect,
  useRef,
  useState,
} from "react";

const roles = [
  {
    id: "sponsor" as const,
    label: "Direksi",
    detail: "Sponsor",
    icon: IconChartBar,
  },
  {
    id: "student" as const,
    label: "Peserta",
    detail: "Siswa",
    icon: IconSchool,
  },
  {
    id: "champion" as const,
    label: "Champion",
    detail: "Pemeriksa",
    icon: IconShieldCheck,
  },
];
const views = [
  { id: "overview" as const, label: "Ringkasan", icon: IconLayoutDashboard },
  { id: "divisions" as const, label: "Per divisi", icon: IconUsers },
  { id: "evidence" as const, label: "Bukti pekerjaan", icon: IconFileCheck },
  { id: "business" as const, label: "Hitung dampak", icon: IconCalculator },
  { id: "method" as const, label: "Cara membaca", icon: IconHelpCircle },
];

const TOUR_STEP_MS = 5000;
const tourSteps: { role: DemoRole; view: RaporView }[] = [
  ...views.map(({ id }) => ({ role: "sponsor" as const, view: id })),
  { role: "student", view: "overview" },
  { role: "champion", view: "overview" },
];

const reportingSteps = [
  { role: "Peserta", action: "Kirim bukti", icon: IconFileCheck },
  { role: "Champion", action: "Periksa hasil", icon: IconShieldCheck },
  { role: "Direksi", action: "Lihat dampak", icon: IconChartBar },
];

export default function RaporDemoPageBIZ() {
  const [role, setRole] = useState<DemoRole>("sponsor");
  const [view, setView] = useState<RaporView>("overview");
  const [quarter, setQuarter] = useState(3);
  const [division, setDivision] = useState("all");
  const [input, setInput] = useState<BusinessCaseInputs>({
    ...INITIAL_BUSINESS_CASE,
  });
  const [status, setStatus] = useState<DemoReview>("draft");
  const [message, setMessage] = useState("");
  const [playing, setPlaying] = useState(false);
  const [headerVisible, setHeaderVisible] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);
  const viewListRef = useRef<HTMLElement>(null);
  const autoStartRef = useRef(true);
  const touring = playing && headerVisible;

  // The tour only runs while the dashboard header is on screen, so content never swaps under someone reading further down.
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setHeaderVisible(entry.isIntersecting);
        if (!entry.isIntersecting || !autoStartRef.current) return;
        autoStartRef.current = false;
        if (!prefersReducedMotion()) setPlaying(true);
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!touring) return;
    const timer = window.setTimeout(() => {
      const current = tourSteps.findIndex(
        (step) =>
          step.role === role && (role !== "sponsor" || step.view === view),
      );
      const next = tourSteps[(current + 1) % tourSteps.length];
      setRole(next.role);
      setView(next.view);
    }, TOUR_STEP_MS);
    return () => window.clearTimeout(timer);
  }, [touring, role, view]);

  // On phones the view list scrolls sideways; keep the active item visible without moving the page.
  useEffect(() => {
    const list = viewListRef.current;
    const item = document.getElementById(`view-${view}`);
    if (!touring || !list || !item) return;
    const offset =
      item.getBoundingClientRect().left - list.getBoundingClientRect().left;
    list.scrollTo({
      left:
        list.scrollLeft + offset - (list.clientWidth - item.clientWidth) / 2,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [touring, view]);

  // Any click or focus inside the demo hands control to the visitor.
  const stopTour = (event: SyntheticEvent) => {
    if ((event.target as Element).closest("[data-tour-toggle]")) return;
    autoStartRef.current = false;
    setPlaying(false);
  };
  const tourProgress = touring && (
    <span
      className="rd-tour-progress"
      style={{ animationDuration: `${TOUR_STEP_MS}ms` }}
      aria-hidden="true"
    />
  );
  const calculation = calculateBusinessCase(input);
  const approvedHours =
    status === "approved" && calculation ? calculation.hours : null;
  const track = (action: string, extra: Record<string, unknown> = {}) =>
    pushGTMEvent("rapor_demo_interaction", {
      action,
      page_path: "/rapor-ai",
      ...extra,
    });
  const focusPanel = () =>
    requestAnimationFrame(() =>
      document
        .getElementById("rapor-role-panel")
        ?.focus({ preventScroll: true }),
    );
  const pickRole = (next: DemoRole) => {
    setRole(next);
    track("role_change", { demo_role: next });
    focusPanel();
  };
  const pickView = (next: RaporView) => {
    setRole("sponsor");
    setView(next);
    track("report_view", { report_view: next });
    focusPanel();
  };
  const editInput = (next: BusinessCaseInputs) => {
    setInput(next);
    if (status !== "draft")
      setMessage("Angka diubah. Tugas perlu dicek ulang oleh champion.");
    setStatus("draft");
  };
  const review = (next: DemoReview) => {
    setStatus(next);
    track(`submission_${next}`);
    if (next === "approved") {
      setQuarter(3);
      setDivision("Finance");
      setView("overview");
      setMessage("Disetujui. Jam dari tugas ini sudah masuk ke Q4 Finance.");
    } else
      setMessage(
        next === "pending"
          ? "Tugas terkirim ke champion. Jam belum masuk rapor."
          : "Tugas dikembalikan. Perbaiki sesuai catatan champion.",
      );
  };
  const reset = () => {
    setInput({ ...INITIAL_BUSINESS_CASE });
    setStatus("draft");
    setQuarter(3);
    setDivision("all");
    setRole("sponsor");
    setView("overview");
    setMessage("Demo direset. Angka kembali seperti awal.");
    track("reset");
  };
  const exportCsv = () => {
    const url = URL.createObjectURL(
      new Blob([reportCsv(quarter, division, approvedHours)], {
        type: "text/csv;charset=utf-8",
      }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `ailene-rapor-demo-q${quarter + 1}-2026-${division.toLowerCase().replaceAll(" ", "-")}.csv`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    track("export_csv", { quarter: quarter + 1, division });
  };
  return (
    <ShellV2BIZ page="rapor">
      <div className="rapor-demo">
        <section
          className="rd-hero rapor-marketing"
          aria-labelledby="rapor-page-title"
        >
          <div>
            <h1 id="rapor-page-title">Apa itu Rapor AI?</h1>
            <p>
              Rapor AI adalah laporan kuartalan yang menunjukkan bagaimana tiap
              divisi memakai AI. Lihat seberapa aktif tim, pekerjaan yang lolos
              pemeriksaan, dan perkiraan jam kerja yang dihemat.
            </p>
            <AppButton href="#demo-rapor" variant="forestV2" size="cta">
              Lihat contoh rapor <IconArrowDown size={17} aria-hidden="true" />
            </AppButton>
          </div>
          <div className="rd-hero-flow">
            <h2>Bagaimana hasil masuk ke rapor?</h2>
            <ol>
              {reportingSteps.map(({ role, action, icon: Icon }, index) => (
                <li key={role}>
                  <span className="rd-hero-icon">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span>{role}</span>
                  <b>{action}</b>
                  {index < reportingSteps.length - 1 && (
                    <IconArrowRight
                      className="rd-hero-arrow"
                      size={15}
                      aria-hidden="true"
                    />
                  )}
                </li>
              ))}
            </ol>
          </div>
        </section>
        <div
          id="demo-rapor"
          className="rd-app"
          onClickCapture={stopTour}
          onFocusCapture={stopTour}
        >
          <aside
            className="rd-sidebar rapor-controls"
            aria-label="Navigasi demo"
          >
            <div className="rd-app-name">
              <span className="rd-app-mark">
                <IconClipboardCheck size={22} />
              </span>
              <div>
                <strong className="rd-wordmark" aria-label="Rapor AI">
                  {Array.from("Rapor AI").map((char, i) => (
                    <span
                      key={i}
                      aria-hidden="true"
                      style={{ "--i": i } as CSSProperties}
                    >
                      {char}
                    </span>
                  ))}
                </strong>
                <small>Ailene for Business</small>
              </div>
            </div>
            <div className="rd-company">
              <span className="rd-avatar">PA</span>
              <div>
                <b>Perusahaan Anda</b>
                <small>Contoh program · 2026</small>
              </div>
            </div>
            <p className="rd-sidebar-label">Lihat sebagai</p>
            <div
              role="tablist"
              aria-label="Pilih tampilan peran"
              aria-orientation="vertical"
              className="rd-role-list"
            >
              {roles.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  id={`role-${item.id}`}
                  role="tab"
                  aria-controls="rapor-role-panel"
                  aria-selected={role === item.id}
                  tabIndex={role === item.id ? 0 : -1}
                  onClick={() => pickRole(item.id)}
                  onKeyDown={(event) => {
                    const direction = ["ArrowRight", "ArrowDown"].includes(
                      event.key,
                    )
                      ? 1
                      : ["ArrowLeft", "ArrowUp"].includes(event.key)
                        ? -1
                        : 0;
                    if (!direction && !["Home", "End"].includes(event.key))
                      return;
                    event.preventDefault();
                    const next =
                      event.key === "Home"
                        ? 0
                        : event.key === "End"
                          ? 2
                          : (index + direction + 3) % 3;
                    setRole(roles[next].id);
                    document.getElementById(`role-${roles[next].id}`)?.focus();
                    track("role_change", { demo_role: roles[next].id });
                  }}
                  className="rd-role"
                >
                  {item.id !== "sponsor" && role === item.id && tourProgress}
                  <item.icon size={18} />
                  <span>
                    {item.label}
                    <small>{item.detail}</small>
                  </span>
                  {item.id === "champion" && status === "pending" && (
                    <b className="rd-count">1</b>
                  )}
                </button>
              ))}
            </div>
            <p className="rd-sidebar-label">Isi rapor</p>
            <nav
              ref={viewListRef}
              aria-label="Bagian rapor"
              className="rd-view-list"
            >
              {views.map((item) => (
                <AppButton
                  key={item.id}
                  variant="bare"
                  size="bare"
                  id={`view-${item.id}`}
                  aria-current={
                    role === "sponsor" && view === item.id ? "page" : undefined
                  }
                  onClick={() => pickView(item.id)}
                  className="rd-nav-item"
                >
                  {role === "sponsor" && view === item.id && tourProgress}
                  <item.icon size={17} />
                  {item.label}
                </AppButton>
              ))}
            </nav>
            <div className="rd-sidebar-bottom">
              <AppButton
                variant="bare"
                size="bare"
                className="rd-nav-item"
                onClick={reset}
              >
                <IconRefresh size={16} />
                Reset demo
              </AppButton>
              <a href="/sprint" className="rd-back-link">
                Lihat program Sprint{" "}
                <IconArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </aside>
          <div className="rd-workspace">
            <div ref={headerRef} className="rd-workspace-top">
              <div key={role} className="rd-workspace-heading">
                <p className="rd-kicker">
                  {role === "sponsor"
                    ? "Tampilan Direksi"
                    : role === "student"
                      ? "Tampilan peserta"
                      : "Tampilan champion"}
                </p>
                <h2>
                  {role === "sponsor"
                    ? "Rapor adopsi AI"
                    : role === "student"
                      ? "Progres belajarmu"
                      : "Periksa hasil kerja"}
                </h2>
                <p className="rd-caption">
                  {role === "sponsor"
                    ? "Pemakaian AI, hasil kerja, dan waktu yang dihemat tim."
                    : role === "student"
                      ? "Lihat kemampuanmu dan kirim hasil praktik."
                      : "Pastikan hasilnya layak sebelum dihitung di rapor."}
                </p>
              </div>
              <div className="rd-toolbar rapor-controls">
                <span data-tour-toggle>
                  <AppButton
                    variant="bare"
                    size="bare"
                    aria-label={
                      playing ? "Jeda putar otomatis" : "Putar otomatis"
                    }
                    title={playing ? "Jeda putar otomatis" : "Putar otomatis"}
                    className="rd-toolbar-button"
                    onClick={() => {
                      setPlaying(!playing);
                      track(playing ? "tour_pause" : "tour_play");
                    }}
                  >
                    {playing ? (
                      <IconPlayerPause size={18} />
                    ) : (
                      <IconPlayerPlay size={18} />
                    )}
                    <span>{playing ? "Jeda" : "Putar"}</span>
                  </AppButton>
                </span>
                {role === "sponsor" && (
                  <>
                    <AppButton
                      variant="bare"
                      size="bare"
                      aria-label="Ekspor CSV"
                      title="Ekspor CSV"
                      className="rd-toolbar-button"
                      onClick={exportCsv}
                    >
                      <IconDownload size={18} />
                      <span>CSV</span>
                    </AppButton>
                    <AppButton
                      variant="bare"
                      size="bare"
                      aria-label="Cetak / PDF"
                      title="Cetak / PDF"
                      className="rd-toolbar-button"
                      onClick={() => {
                        track("print", { quarter: quarter + 1, division });
                        window.print();
                      }}
                    >
                      <IconPrinter size={18} />
                      <span>PDF</span>
                    </AppButton>
                  </>
                )}
                <span className="rd-profile" aria-label="Profil contoh">
                  {role === "student"
                    ? "P17"
                    : role === "champion"
                      ? "CH"
                      : "HC"}
                </span>
              </div>
            </div>
            <div className="rd-demo-notice">
              Semua angka & aktivitas adalah contoh. Perubahan tidak disimpan.
            </div>
            {role === "sponsor" && (
              <div className="rd-filter-row rapor-controls">
                <div className="rd-view-title">
                  <h2>{views.find((item) => item.id === view)?.label}</h2>
                  <span>2026</span>
                </div>
                <div className="rd-filters">
                  <label>
                    <span className="sr-only">Periode laporan</span>
                    <select
                      id="rapor-quarter"
                      aria-label="Periode laporan"
                      value={quarter}
                      onChange={(e) => {
                        setQuarter(Number(e.target.value));
                        track("quarter_change", {
                          quarter: Number(e.target.value) + 1,
                        });
                      }}
                    >
                      {RAPOR_QUARTERS.map((period, i) => (
                        <option key={period} value={i}>
                          Q{i + 1} · {period}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span className="sr-only">Cakupan divisi</span>
                    <select
                      id="rapor-division"
                      aria-label="Cakupan divisi"
                      value={division}
                      onChange={(e) => {
                        setDivision(e.target.value);
                        track("division_change", { division: e.target.value });
                      }}
                    >
                      <option value="all">Semua divisi</option>
                      {raporDivisions.map((name) => (
                        <option key={name}>{name}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            )}
            <p
              role="status"
              aria-live="polite"
              className={message ? "rd-feedback rapor-feedback" : "sr-only"}
            >
              {message}
            </p>
            <div
              id="rapor-role-panel"
              role="tabpanel"
              data-role={role}
              aria-labelledby={`role-${role}`}
              tabIndex={-1}
              className="rd-content"
            >
              {role === "sponsor" ? (
                <>
                  <div className="rd-print-title">
                    <h2>Rapor adopsi AI · Q{quarter + 1} 2026</h2>
                    <p>
                      {division === "all" ? "Semua divisi" : division} · Data
                      sintetis
                    </p>
                  </div>
                  <RaporSponsorBIZ
                    quarter={quarter}
                    division={division}
                    approvedHours={approvedHours}
                    onDivision={(next) => {
                      setDivision(next);
                      track("division_detail", { division: next });
                    }}
                    onQuarter={setQuarter}
                    view={view}
                    onView={pickView}
                    onTry={() =>
                      pickRole(
                        status === "draft" || status === "revision"
                          ? "student"
                          : "champion",
                      )
                    }
                    status={status}
                  />
                  <div data-active={view === "business"} className="rapor-view">
                    <RaporBusinessCaseBIZ input={input} onInput={editInput} />
                  </div>
                  <section
                    id="metode"
                    data-active={view === "method"}
                    className="rapor-view rd-method"
                  >
                    <h2>Cara membaca rapor</h2>
                    <p className="rd-caption">
                      Buka penjelasan yang ingin kamu cek.
                    </p>
                    {[
                      [
                        "Jam dihemat",
                        "Selisih waktu sebelum dan sesudah memakai AI, termasuk waktu review. Dikalikan jumlah tugas, pengguna, dan realisasi pemakaian. Jam baru masuk rapor setelah champion memeriksa hasilnya. Angka bulanan tiap kuartal bukan total kumulatif.",
                      ],
                      [
                        "Aktif pakai AI",
                        "Persentase pengguna aktif di tiap divisi pada minggu pengamatan. Angka ringkasan adalah rata-rata divisi dengan bobot yang sama, bukan rata-rata seluruh karyawan. Pada contoh Q4 hasilnya 62%.",
                      ],
                      [
                        "Skor kesiapan",
                        "Ailene Score, skala 0–100. Ringkasan merata-ratakan skor divisi. Grafik peserta menggunakan enam pilar skala 0–5; ini contoh profil, bukan formula sertifikasi.",
                      ],
                      [
                        "Status divisi",
                        "Sesuai target: pekerjaan berjalan dan tetap direview. Perlu dibantu: ada hambatan adopsi. Berisiko: perlu keputusan sponsor. Status contoh juga mempertimbangkan konteks pekerjaan, bukan skor saja.",
                      ],
                      [
                        "Nilai waktu dan hemat kas",
                        "Waktu yang kembali bisa dipakai untuk pekerjaan lain. Nilai rupiahnya adalah asumsi kapasitas. Hemat kas baru bisa diakui jika ada bukti biaya turun, misalnya lembur atau vendor. Itu belum diukur dalam demo.",
                      ],
                      [
                        "Dari mana datanya?",
                        "Lima divisi dan empat kuartal memakai contoh landing Ailene. Identitas, hasil assessment, bukti, validasi, dan rencana kerja semuanya sintetis. Simulasi tidak terhubung ke data klien atau LMS produksi.",
                      ],
                    ].map(([title, copy]) => (
                      <details key={title} className="rd-panel rd-method-item">
                        <summary>
                          {title}
                          <IconHelpCircle size={17} />
                        </summary>
                        <p>{copy}</p>
                      </details>
                    ))}
                  </section>
                </>
              ) : (
                <RaporWorkflowBIZ
                  role={role}
                  input={input}
                  status={status}
                  onInput={editInput}
                  onStatus={review}
                  onRole={pickRole}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </ShellV2BIZ>
  );
}
