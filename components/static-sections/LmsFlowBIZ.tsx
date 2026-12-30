import { Check } from "lucide-react";

// The six stages of the guided use case in the LMS, with one worked example.
const steps: [title: string, example: string][] = [
  ["Pekerjaan harian", "Rekap penjualan 6 cabang, tiap Senin."],
  ["Kirim contoh", "File minggu lalu, nama pelanggan disamarkan."],
  ["Proses sekarang", "Disalin satu per satu ke Excel."],
  ["Saran workflow", "LMS menyusun langkah dan prompt-nya."],
  ["Coba & centang", "Dijalankan di pekerjaan asli, dicek per langkah."],
  ["Bukti & cerita", "Hasilnya dilampirkan, lalu dikirim ke champion."],
];

export default function LmsFlowBIZ() {
  return (
    <section className="band" aria-labelledby="alur-h">
      <div className="wrap">
        <div className="lms-flow">
          <div className="halftone" aria-hidden="true" />
          <h2 id="alur-h">Dari satu pekerjaan rutin sampai ada buktinya</h2>
          <p>
            LMS menuntun karyawan lewat enam langkah. Contohnya, rekap penjualan
            yang biasanya menghabiskan Senin pagi.
          </p>
          <ol>
            {steps.map(([title, example], i) => (
              <li key={title}>
                <i aria-hidden="true">{i + 1}</i>
                <h3>{title}</h3>
                <p>{example}</p>
              </li>
            ))}
          </ol>
          <div className="lms-result">
            <dl>
              <div>
                <dt>Sebelum</dt>
                <dd>
                  <i aria-hidden="true" />
                  180 menit
                </dd>
              </div>
              <div>
                <dt>Dengan AI</dt>
                <dd>
                  <i aria-hidden="true" style={{ width: "22%" }} />
                  40 menit
                </dd>
              </div>
            </dl>
            <p>
              <Check size={16} strokeWidth={3} aria-hidden="true" />
              Diterima champion
            </p>
          </div>
          <p className="lms-flow-note">
            Contoh ilustrasi. Waktu sebelum dan sesudah diisi karyawan, lalu
            diperiksa champion.
          </p>
        </div>
      </div>
    </section>
  );
}
