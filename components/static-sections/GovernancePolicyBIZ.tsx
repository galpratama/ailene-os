import { Ban, Check, Search, type LucideIcon } from "lucide-react";

const columns: {
  label: string;
  tone: "ok" | "warn" | "risk";
  icon: LucideIcon;
  rules: string[];
}[] = [
  {
    label: "Boleh",
    tone: "ok",
    icon: Check,
    rules: [
      "Copilot dengan akun perusahaan",
      "Memo internal dibuat dengan AI",
      "Merapikan notulen yang sudah disamarkan",
    ],
  },
  {
    label: "Dicek dulu",
    tone: "warn",
    icon: Search,
    rules: [
      "Bahan rapat Direksi dibuat dengan AI",
      "Balasan ke pelanggan yang ditulis AI",
      "Angka dari AI yang masuk laporan",
    ],
  },
  {
    label: "Tidak boleh",
    tone: "risk",
    icon: Ban,
    rules: [
      "Data pelanggan di AI publik",
      "Kontrak di luar akun perusahaan",
      "Akun AI pribadi untuk pekerjaan kantor",
    ],
  },
];

export default function GovernancePolicyBIZ() {
  return (
    <section className="band" aria-labelledby="aturan-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="aturan-h">Aturannya cukup satu halaman</h2>
          <p>
            Supaya benar-benar dipakai, yang dipegang karyawan cukup tiga daftar
            ini.
          </p>
        </div>
        <div className="gov-policy">
          {columns.map(({ label, tone, icon: Icon, rules }) => (
            <div key={label} className={tone}>
              <h3>
                <Icon size={18} strokeWidth={2.5} aria-hidden="true" />
                {label}
              </h3>
              <ul>
                {rules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="muted small mt-5.5">
          Contoh format. Isinya kita susun bersama tim IT dan Legal Anda, sesuai
          kondisi perusahaan.
        </p>
      </div>
    </section>
  );
}
