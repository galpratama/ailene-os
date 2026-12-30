import { Check, EyeOff, KeyRound, Lock, UserCheck } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";

type Row = [name: string, contact: string, value: string];
const original: Row[] = [
  ["Siti Aminah", "siti@contoh.co.id", "Rp48,2 jt"],
  ["Budi Hartono", "budi@contoh.co.id", "Rp31,7 jt"],
  ["Dewi Lestari", "dewi@contoh.co.id", "Rp12,9 jt"],
];
const masked: Row[] = [
  ["Pelanggan A", "••••••••", "Rp50 jt"],
  ["Pelanggan B", "••••••••", "Rp30 jt"],
  ["Pelanggan C", "••••••••", "Rp10 jt"],
];

function Sheet({
  file,
  rows,
  safe,
}: {
  file: string;
  rows: Row[];
  safe?: boolean;
}) {
  return (
    <div className={`gov-sheet ${safe ? "safe" : ""}`}>
      <p>
        {safe ? <EyeOff size={15} /> : <Lock size={15} />}
        {file}
      </p>
      <ul>
        {rows.map((row) => (
          <li key={row[0]}>
            {row.map((cell) => (
              <span key={cell}>{cell}</span>
            ))}
          </li>
        ))}
      </ul>
    </div>
  );
}

const tools = ["copilot", "gemini", "chatgpt", "claude"];

const steps: { title: string; copy: string; art: ReactNode }[] = [
  {
    title: "File asli tetap di kantor Anda",
    copy: "Data pelanggan yang asli tidak dipakai untuk latihan.",
    art: <Sheet file="pelanggan-asli.xlsx" rows={original} />,
  },
  {
    title: "Isinya disamarkan dulu",
    copy: "Nama diganti, kontak ditutup, angkanya diubah. Bentuk filenya tetap sama, jadi latihannya tetap nyata.",
    art: <Sheet file="latihan-lab-2.xlsx" rows={masked} safe />,
  },
  {
    title: "Diolah di akun AI kantor",
    copy: "Peserta masuk dengan akun perusahaan, bukan akun pribadi.",
    art: (
      <div className="gov-tenant">
        <p>
          <KeyRound size={15} />
          Akun perusahaan Anda
        </p>
        <ul>
          {tools.map((name) => (
            <li key={name}>
              <Image
                src={`/biz/v2/icons/${name}.png`}
                alt=""
                width={36}
                height={36}
              />
            </li>
          ))}
        </ul>
      </div>
    ),
  },
  {
    title: "Hasilnya dicek orang",
    copy: "AI bisa salah. Sebelum dipakai, hasilnya diperiksa manusia.",
    art: (
      <div className="gov-review">
        <p>
          <UserCheck size={18} />
          Diperiksa champion
        </p>
        {["Angka cocok dengan sumber", "Tidak ada data asli"].map((item) => (
          <span key={item}>
            <Check size={14} strokeWidth={3} />
            {item}
          </span>
        ))}
      </div>
    ),
  },
];

export default function GovernanceJourneyBIZ() {
  return (
    <section className="band alt" id="alur-data" aria-labelledby="alur-data-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="alur-data-h">Perjalanan satu file sampai ke kelas</h2>
          <p>Yang masuk ke latihan adalah salinan yang sudah disamarkan.</p>
        </div>
        <ol className="gov-steps">
          {steps.map(({ title, copy, art }, i) => (
            <li key={title}>
              <div className="gov-art" aria-hidden="true">
                <div className="halftone" />
                {art}
              </div>
              <span aria-hidden="true">{i + 1}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </li>
          ))}
        </ol>
        <p className="muted small mt-5.5">Nama dan angka di gambar karangan.</p>
      </div>
    </section>
  );
}
