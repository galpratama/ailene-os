import SpecialistMockupBIZ from "@/components/elements/SpecialistMockupBIZ";
import type { SpecialistWindow } from "@/lib/biz-specialist";
import Image from "next/image";

const phases: {
  weeks: string;
  title: string;
  copy: string;
  window?: SpecialistWindow;
}[] = [
  {
    weeks: "Minggu 1–2",
    title: "Ukur dulu, baru latihan",
    copy: "Kita catat kemampuan setiap peserta sebelum mulai. Tanpa angka awal, tidak ada yang bisa dibandingkan di minggu 10.",
    window: {
      title: "Skor awal",
      sub: "Per divisi",
      badge: "Contoh",
      body: {
        kind: "rank",
        rows: [
          ["Sales", 41, "41"],
          ["Finance", 38, "38"],
          ["HR", 36, "36"],
          ["Operations", 29, "29"],
        ],
      },
      note: {
        icon: "check",
        title: "Target disepakati Direksi",
        text: "Finance: laporan bulanan selesai dua hari lebih cepat.",
        foot: "Diukur lagi di minggu 10",
      },
    },
  },
  {
    weeks: "Minggu 3–9",
    title: "Praktik di pekerjaan yang sama",
    copy: "Delapan lab memakai tugas yang memang harus selesai minggu itu. Yang berhasil dicatat, diperiksa champion, baru dihitung jamnya.",
    window: {
      title: "Use case masuk",
      sub: "Minggu 6",
      badge: "Dicek champion",
      body: {
        kind: "rows",
        rows: [
          ["Rekap laporan cabang", "6 jam/bln", "Lolos"],
          ["Draf balasan klaim", "4 jam/bln", "Lolos"],
          ["Ringkasan kontrak", "3 jam/bln", "Menunggu", true],
          ["Notulen rapat mingguan", "2 jam/bln", "Lolos"],
        ],
      },
      note: {
        icon: "alert",
        title: "Kenapa belum lolos?",
        text: "Bukti hasil sesudahnya belum dilampirkan.",
        foot: "Dikembalikan ke peserta",
      },
    },
  },
  {
    weeks: "Minggu 10",
    title: "Demo Day di depan Direksi",
    copy: "Setiap tim menunjukkan use case terbaiknya. Pemenangnya diberi penghargaan, lalu kemampuan semua peserta diukur ulang.",
  },
];

export default function SprintPhasesBIZ() {
  return (
    <section className="band" aria-labelledby="fase-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="fase-h">Bukan cuma ikut kelas</h2>
          <p>Ada yang dicatat di awal, di tengah, dan di akhir.</p>
        </div>
        <div className="jobs sprint-phases">
          {phases.map(({ weeks, title, copy, window }) => (
            <article className="job" key={weeks}>
              <div className="job-txt">
                <p className="job-no">{weeks}</p>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
              {window ? (
                <div className="job-art" aria-hidden="true">
                  <div className="halftone" />
                  <SpecialistMockupBIZ window={window} />
                </div>
              ) : (
                <>
                  <div className="job-art sprint-photo">
                    <Image
                      src="/biz/v2/demoday-present.webp"
                      width={760}
                      height={570}
                      alt="Peserta Demo Day menyimak presentasi workflow di layar besar"
                    />
                  </div>
                  <div className="sprint-winners">
                    <Image
                      src="/biz/v2/demoday-winners.webp"
                      width={760}
                      height={570}
                      alt="Pemenang Demo Day berdiri di panggung memegang penghargaan"
                    />
                  </div>
                </>
              )}
            </article>
          ))}
        </div>
        <p className="muted small mt-5.5">
          Angka di dalam gambar hanya contoh, bukan hasil klien.
        </p>
      </div>
    </section>
  );
}
