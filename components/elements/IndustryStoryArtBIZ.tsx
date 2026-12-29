import {
  Construction,
  EyeOff,
  Mountain,
  Ship,
  TriangleAlert,
  Truck,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

function Tag({ warn, children }: { warn?: boolean; children: ReactNode }) {
  return <em className={warn ? "warn" : undefined}>{children}</em>;
}

function ProgressArt() {
  return (
    <>
      <svg viewBox="0 0 480 236" fill="none">
        <path className="grid" d="M0 40H480M0 96H480M0 152H480M0 208H480" />
        <path
          className="gap"
          d="M196 122C236 88 262 74 300 62V92C262 100 232 116 196 134Z"
        />
        <path
          className="plan"
          d="M0 206C90 200 140 172 196 122S330 34 480 24"
        />
        <path
          className="real"
          d="M0 206C90 202 140 178 196 134C232 116 262 100 300 92"
        />
        <circle cx={300} cy={92} r={6} />
        <text x={312} y={112}>
          Realisasi 54%
        </text>
        <text x={196} y={52} className="soft">
          Rencana 60%
        </text>
        {["Agt", "Sep", "Okt", "Nov", "Des"].map((m, i) => (
          <text key={m} x={i * 98} y={230} className="soft">
            {m}
          </text>
        ))}
      </svg>
      <div className="art-tags">
        <Tag>WhatsApp</Tag>
        <Tag>PDF</Tag>
        <Tag>Foto papan tulis</Tag>
        <Tag warn>1 site belum kirim</Tag>
      </div>
    </>
  );
}

const stations: [LucideIcon, string, string, boolean?][] = [
  [Mountain, "Pit", "1.240 ton"],
  [Truck, "Hauling", "1.190 ton"],
  [Construction, "Crusher", "Berhenti 02.10", true],
  [Ship, "Pelabuhan", "980 ton"],
];
const hours = [82, 86, 84, 88, 26, 12, 58, 80, 84, 86, 90, 88];

function ShiftArt() {
  return (
    <>
      <ol className="art-flow">
        {stations.map(([Icon, name, value, warn]) => (
          <li key={name} className={warn ? "warn" : undefined}>
            <i>
              <Icon size={22} strokeWidth={1.75} />
            </i>
            <b>{name}</b>
            <span>{value}</span>
          </li>
        ))}
      </ol>
      <div className="art-hours">
        {hours.map((height, i) => (
          <i
            key={i}
            className={height < 60 ? "warn" : undefined}
            style={{ height: `${height}%` }}
          />
        ))}
      </div>
      <p className="art-axis">
        <span>22.00</span>
        <span>02.00</span>
        <span>06.00</span>
      </p>
    </>
  );
}

const fields: [string, number | string][] = [
  ["Nama nasabah", 150],
  ["NIK", 190],
  ["Nomor rekening", 130],
  ["Jenis usaha", "Distribusi pangan"],
  ["Penjualan setahun", "Naik 11%"],
  ["Rasio utang", "0,42"],
];

function MaskedArt() {
  return (
    <dl className="art-doc">
      {fields.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          {typeof value === "number" ? (
            <dd>
              <i style={{ width: value }} />
              <EyeOff size={15} strokeWidth={2} />
            </dd>
          ) : (
            <dd>{value}</dd>
          )}
        </div>
      ))}
    </dl>
  );
}

const shelves: [string, number, number, string, boolean?][] = [
  ["Mi instan", 9, 9, "14 hari"],
  ["Teh botol", 2, 9, "2 hari", true],
  ["Susu 1 liter", 5, 9, "4 hari"],
];

function ShelfArt() {
  return (
    <ul className="art-shelf">
      {shelves.map(([name, filled, size, left, warn]) => (
        <li key={name}>
          <div>
            {Array.from({ length: size }, (_, i) => (
              <i key={i} className={i < filled ? "on" : undefined} />
            ))}
          </div>
          <p>
            {name}
            <Tag warn={warn}>
              {warn && <TriangleAlert size={12} strokeWidth={2.25} />}
              Sisa {left}
            </Tag>
          </p>
        </li>
      ))}
    </ul>
  );
}

const arts: Record<
  string,
  { title: string; sub: string; Art: () => ReactNode }
> = {
  "konstruksi-infrastruktur": {
    title: "Kurva S, Proyek B",
    sub: "Minggu 18",
    Art: ProgressArt,
  },
  "pertambangan-energi": {
    title: "Site Timur",
    sub: "Shift malam",
    Art: ShiftArt,
  },
  "perbankan-keuangan": {
    title: "Data debitur",
    sub: "Aman untuk latihan",
    Art: MaskedArt,
  },
  "fmcg-fnb-ritel": {
    title: "Rak depan",
    sub: "Outlet Kemang",
    Art: ShelfArt,
  },
};

export default function IndustryStoryArtBIZ({
  slug,
  caption,
}: {
  slug: string;
  caption: string;
}) {
  const { title, sub, Art } = arts[slug];
  return (
    <figure className="chat story-art">
      <div className="chat-head">
        <b>{title}</b>
        <span>{sub}</span>
      </div>
      <div className="art-body" aria-hidden="true">
        <Art />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
