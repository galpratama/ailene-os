// AI Transformation 2026 case study, read from the shared Claude artifact.
// Hours and workdays are approximate annual estimates, not audited cost savings.
const PHOTO_DIR = "/biz/case-studies/hutama-karya/transformation-2026";
export const hkTransformationImage = (file: string) => `${PHOTO_DIR}/${file}`;
export const hkTransformationCase = {
  title:
    "Studi Kasus Hutama Karya: ±1.300 Jam Kerja per Tahun Kembali ke Tim HC | Ailene",
  description:
    "Program AI Transformation 2026 Sevenpreneur × Ailene: 40+ peserta Human Capital Hutama Karya membangun 20+ alat kerja, dengan perkiraan penghematan ±1.300 jam per tahun.",
  headline: "±1.300 jam kerja per tahun, kembali ke tim HC.",
  lead: "Selain menekan biaya, yang kembali adalah waktu. Dalam tiga bulan, 40+ peserta Divisi Human Capital belajar AI untuk pekerjaan sehari-hari, lalu membangun sendiri 20+ alat kerja di tools yang sudah dipakai kantor.",
  answer:
    "Divisi Human Capital PT Hutama Karya (Persero) mengikuti program AI Transformation 2026 dari Sevenpreneur × Ailene selama tiga bulan. 40+ peserta belajar AI for Work, lalu membangun 20+ alat kerja yang dipresentasikan di Capstone Day. Alat-alat itu menghemat ±1.300 jam kerja per tahun, dan rata-rata skor post-test naik 50% dibanding pretest.",
  summary: [
    { value: "3 bulan", label: "Durasi program" },
    { value: "40+", label: "Peserta Divisi Human Capital" },
    { value: "20+", label: "Alat kerja dibangun untuk Capstone Day" },
    { value: "+50%", label: "Rata-rata skor post-test dibanding pretest" },
    { value: "56–94%", label: "Lebih cepat per pekerjaan" },
  ],
  facts: [
    ["Klien", "PT Hutama Karya (Persero)"],
    ["Unit", "Divisi Human Capital"],
    ["Program", "AI Transformation 2026"],
    ["Penyelenggara", "Sevenpreneur × Ailene"],
    ["Fokus", "AI for Work"],
    ["Durasi", "3 bulan"],
    ["Peserta", "40+ orang"],
    ["Capstone", "20+ proyek"],
  ],
  challenge: [
    "Divisi Human Capital mengurus pekerjaan yang padat dokumen dan data: korespondensi, administrasi karyawan, penilaian talenta, sampai pemantauan kontrak.",
    "Kemampuan AI di dalam tim tidak merata, dan belum ada cara bersama yang aman untuk memakainya di pekerjaan nyata.",
  ],
  journey: [
    {
      title: "Belajar",
      copy: "Training AI for Work untuk Divisi Human Capital. Setiap konsep dijelaskan lewat satu analogi: AI sebagai anak magang yang pintar tapi belum kenal perusahaan. Aman, tidak bergantung satu tools, dan langsung dipraktikkan.",
    },
    {
      title: "Membangun",
      copy: "Transformation Sprint. Setiap peserta memilih satu pekerjaan nyata yang paling menyita waktu, lalu didampingi membangun solusinya dengan tools yang sudah tersedia di kantor.",
    },
    {
      title: "Membuktikan",
      copy: "Capstone Day. Peserta mempresentasikan alat buatannya di depan pimpinan, lengkap dengan angka sebelum dan sesudah, lalu dinilai dengan rubrik yang sama.",
    },
  ],
  impacts: [
    {
      id: "talent",
      name: "Talent management",
      share: "±50% dari total",
      hours: "±640",
      days: 81,
      copy: "AI jadi penilai pertama untuk form pengembangan karyawan dan kandidat suksesi. Tim tinggal memvalidasi.",
      evidence:
        "Ribuan form pengembangan karyawan dinilai dengan aturan yang sama.",
      result: "83–94% lebih cepat per penilaian",
      kind: "table",
    },
    {
      id: "documents",
      name: "Korespondensi & kepatuhan dokumen",
      share: "±25% dari total",
      hours: "±300",
      days: 38,
      copy: "Dokumen dicek sesuai pedoman sebelum naik ke atasan, jadi tidak bolak-balik direvisi karena salah bentuk.",
      evidence:
        "Pemeriksanya bisa dipasang di akun rekan lain dalam sekitar tiga menit.",
      result: "±3 menit untuk dipakai rekan lain",
      kind: "checklist",
    },
    {
      id: "services",
      name: "Layanan & administrasi HC",
      share: "±20% dari total",
      hours: "±270",
      days: 35,
      copy: "Dokumen karyawan, pengingat kontrak, dan surat tugas disiapkan otomatis dari data yang sudah ada.",
      evidence:
        "Satu input data menjadi satu set dokumen yang siap ditandatangani.",
      result: "67–85% lebih cepat per pekerjaan",
      kind: "doc",
    },
    {
      id: "learning",
      name: "Learning & development",
      share: "±5% dari total",
      hours: "±50",
      days: 6,
      copy: "Riwayat pelatihan dan komunikasi program belajar tersusun dalam hitungan detik.",
      evidence: "Riwayat pelatihan ribuan personel ada di satu dasbor.",
      result: "45 mnt → detik per permintaan riwayat",
      kind: "chat",
    },
  ],
  scale: [
    {
      value: "±3 menit",
      copy: "untuk memasang pemeriksa dokumen di akun rekan lain.",
    },
    {
      value: "±500 jam",
      copy: "per tahun bila alat pengingat dipakai 10 orang di unit lain.",
    },
    {
      value: "0 lisensi baru",
      copy: "Semua dibangun di tools yang sudah dipakai kantor.",
    },
  ],
  awards: ["Best Project", "Highest XP", "Runner Up", "2nd Runner Up"],
} as const;
