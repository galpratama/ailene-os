import AppButton from "@/components/buttons/AppButton";
import { RAPOR_DEMO_PATH } from "@/lib/biz-rapor-demo";
import { Check } from "lucide-react";
import type { ReactNode } from "react";

const outputs: { title: string; copy: string; art: ReactNode }[] = [
  {
    title: "Skor sebelum dan sesudah",
    copy: "Untuk setiap peserta, diukur di awal dan di minggu 10.",
    art: (
      <div className="out-score">
        <span>
          <i style={{ height: "42%" }} />
          <b>38</b>
          Awal
        </span>
        <span>
          <i style={{ height: "78%" }} />
          <b>71</b>
          Minggu 10
        </span>
      </div>
    ),
  },
  {
    title: "Use case yang sudah diperiksa",
    copy: "Lengkap dengan bukti dan nama champion yang memeriksanya.",
    art: (
      <div className="out-proof">
        <b>Rekap laporan cabang</b>
        <span>Sebelum: 8 jam</span>
        <span>Sesudah: 2 jam</span>
        <em>
          <Check size={14} strokeWidth={3} />
          Dicek champion Finance
        </em>
      </div>
    ),
  },
  {
    title: "Jam yang dihemat",
    copy: "Per divisi, per bulan. Hanya dari use case yang lolos.",
    art: (
      <div className="out-hours">
        <strong>128</strong>
        <span>jam per bulan</span>
        <small>21 use case, 3 divisi</small>
      </div>
    ),
  },
  {
    title: "Rapor AI pertama",
    copy: "Satu halaman untuk Direksi, plus rencana kuartal berikutnya.",
    art: (
      <ul className="out-rapor">
        <li>
          Finance <i className="ok" />
        </li>
        <li>
          Sales <i className="ok" />
        </li>
        <li>
          Operations <i className="warn" />
        </li>
        <li>
          Legal <i className="risk" />
        </li>
      </ul>
    ),
  },
];

export default function SprintOutputsBIZ() {
  return (
    <section className="band alt" id="hasil" aria-labelledby="hasil-h">
      <div className="wrap">
        <div className="sprint-out">
          <div className="halftone" aria-hidden="true" />
          <div className="sprint-out-head">
            <h2 id="hasil-h">Yang Anda bawa ke rapat Direksi</h2>
            <p>Empat hal ini sudah di tangan Anda di minggu 10.</p>
            <AppButton
              href={RAPOR_DEMO_PATH}
              variant="lime"
              size="cta"
              className="btn lime"
              trackPlacement="programs"
              ctaId="rapor_demo_sprint"
            >
              Buka contoh Rapor AI
            </AppButton>
          </div>
          <ul>
            {outputs.map(({ title, copy, art }) => (
              <li key={title}>
                <div className="out-art" aria-hidden="true">
                  {art}
                </div>
                <h3>{title}</h3>
                <p>{copy}</p>
              </li>
            ))}
          </ul>
          <p className="sprint-out-note">
            Angka di gambar hanya contoh. Hasil tiap perusahaan berbeda.
          </p>
        </div>
      </div>
    </section>
  );
}
