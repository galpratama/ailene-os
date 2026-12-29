import {
  Check,
  FileSpreadsheet,
  Mail,
  Search,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

function Window({
  title,
  sub,
  badge,
  children,
}: {
  title: string;
  sub: string;
  badge: string;
  children: ReactNode;
}) {
  return (
    <div className="win">
      <div className="win-head">
        <b>{title}</b>
        <span>{sub}</span>
        <em>{badge}</em>
      </div>
      <div className="win-body">{children}</div>
    </div>
  );
}

function Note({
  icon: Icon,
  title,
  foot,
  children,
}: {
  icon: LucideIcon;
  title: string;
  foot: string;
  children: ReactNode;
}) {
  return (
    <div className="win-note">
      <b>
        <Icon size={14} strokeWidth={2} />
        {title}
      </b>
      {children}
      <span>{foot}</span>
    </div>
  );
}

function Figures({ items }: { items: [string, string, boolean?][] }) {
  return (
    <ul className="win-figs">
      {items.map(([label, value, warn]) => (
        <li key={label}>
          {label}
          <b className={warn ? "warn" : undefined}>{value}</b>
        </li>
      ))}
    </ul>
  );
}

function ReportArt() {
  return (
    <>
      <div className="win-chip">
        <FileSpreadsheet size={14} strokeWidth={1.75} />4 file Excel
      </div>
      <Window title="Laporan direksi" sub="November" badge="Draf">
        <p className="win-title">Laba naik, biaya logistik perlu dibahas</p>
        <div className="win-bars">
          {[46, 58, 52, 70, 64, 88].map((height, i) => (
            <i key={i} style={{ height: `${height}%` }} />
          ))}
        </div>
        <Figures
          items={[
            ["Pendapatan", "Rp12,4 M"],
            ["Logistik", "Rp1,9 M", true],
            ["Laba usaha", "Rp2,1 M"],
          ]}
        />
      </Window>
    </>
  );
}

const gaps: [string, number, string][] = [
  ["Logistik", 92, "+18%"],
  ["Listrik", 50, "+9%"],
  ["Lembur", 34, "+6%"],
  ["Perjalanan", 18, "+3%"],
];

function VarianceArt() {
  return (
    <>
      <Window title="Selisih anggaran" sub="Terbesar dulu" badge="4 pos">
        <ol className="win-rank">
          {gaps.map(([name, width, value]) => (
            <li key={name}>
              <span>{name}</span>
              <i>
                <i style={{ width: `${width}%` }} />
              </i>
              <b>{value}</b>
            </li>
          ))}
        </ol>
      </Window>
      <Note
        icon={Search}
        title="Kenapa logistik naik?"
        foot="Sumber: Biaya.xlsx, sel F24"
      >
        Ada dua pengiriman darurat di minggu ketiga.
      </Note>
    </>
  );
}

const steps: [string, string, boolean][] = [
  ["Rekonsiliasi bank", "Dina", true],
  ["Jurnal penyesuaian", "Raka", true],
  ["Cek persediaan", "Dina", true],
  ["Review controller", "Sari", false],
  ["Laporan final", "Sari", false],
];

function ClosingArt() {
  return (
    <Window title="Tutup buku" sub="November" badge="3 dari 5 selesai">
      <ul className="win-steps">
        {steps.map(([name, person, done], i) => (
          <li key={name} className={done ? "done" : undefined}>
            <i>{done && <Check size={12} strokeWidth={3} />}</i>
            <span>{name}</span>
            <small>{person}</small>
            <b>H+{i + 1}</b>
          </li>
        ))}
      </ul>
    </Window>
  );
}

const invoices: [string, string, string, boolean][] = [
  ["Pelanggan A", "Rp84 jt", "Cocok", true],
  ["Pelanggan B", "Rp36 jt", "Kurang Rp1,2 jt", false],
  ["Pelanggan C", "Rp52 jt", "Cocok", true],
];

function ReceivableArt() {
  return (
    <>
      <Window title="Piutang" sub="Bank vs buku" badge="1 perlu dicek">
        <ul className="win-rows">
          {invoices.map(([name, amount, status, ok]) => (
            <li key={name}>
              <span>{name}</span>
              <b>{amount}</b>
              <em className={ok ? undefined : "warn"}>
                {!ok && <TriangleAlert size={11} strokeWidth={2.25} />}
                {status}
              </em>
            </li>
          ))}
        </ul>
      </Window>
      <Note
        icon={Mail}
        title="Draf untuk Pelanggan B"
        foot="Belum dikirim, menunggu dicek tim"
      >
        Selamat pagi, pembayaran bulan lalu masih kurang Rp1,2 juta.
      </Note>
    </>
  );
}

function ForecastArt() {
  return (
    <Window title="Forecast 2027" sub="Tiga skenario" badge="Asumsi tertulis">
      <svg className="win-chart" viewBox="0 0 480 170" fill="none">
        <path className="grid" d="M0 40 H400 M0 85 H400 M0 130 H400" />
        <path
          className="cone"
          d="M150 104 C230 92 310 58 400 26 V132 C310 124 230 112 150 104 Z"
        />
        <path
          className="past"
          d="M0 134 C40 126 60 130 90 116 S130 108 150 104"
        />
        <path className="up" d="M150 104 C230 92 310 58 400 26" />
        <path className="base" d="M150 104 C230 98 310 84 400 72" />
        <path className="low" d="M150 104 C230 112 310 124 400 132" />
        <circle cx={150} cy={104} r={4} />
        <text x={410} y={31}>
          Optimis
        </text>
        <text x={410} y={77}>
          Dasar
        </text>
        <text x={410} y={137}>
          Hati-hati
        </text>
      </svg>
      <Figures
        items={[
          ["Volume", "+6%"],
          ["Harga jual", "+4%"],
          ["Biaya bahan", "+5%"],
        ]}
      />
    </Window>
  );
}

const arts: Record<string, () => ReactNode> = {
  "laporan-bulanan": ReportArt,
  varians: VarianceArt,
  closing: ClosingArt,
  "ap-ar": ReceivableArt,
  "forecast-budget": ForecastArt,
};

// Illustrated product windows, after coframe.com. The figures are examples, never client data.
export default function FinanceMockupBIZ({ id }: { id: string }) {
  const Art = arts[id];
  return Art ? <Art /> : null;
}
