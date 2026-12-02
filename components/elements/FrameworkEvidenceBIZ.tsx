import { ClipboardCheck, FileCheck2, ScanLine } from "lucide-react";

const steps = [
  { when: "Sebelum program", title: "Titik awal terlihat.", body: "Kebutuhan dan target tiap peran dicatat sebelum peserta mulai berlatih.", proof: "Survei & target peran", icon: ScanLine },
  { when: "Saat kelas", title: "Kemampuan dipraktikkan.", body: "Latihan memakai tugas nyata, dengan hasil yang bisa diperiksa bersama.", proof: "Hasil tugas nyata", icon: FileCheck2 },
  { when: "Setelah program", title: "Penerapan ditinjau.", body: "Tindak lanjut melihat penggunaan di pekerjaan dan indikator yang disepakati.", proof: "Follow-up & indikator", icon: ClipboardCheck },
];

export default function FrameworkEvidenceBIZ() {
  return (
    <ol aria-label="Jejak bukti dalam program Ailene" className="grid gap-4 min-[760px]:grid-cols-3">
      {steps.map(({ when, title, body, proof, icon: Icon }, index) => (
        <li key={when} className="flex flex-col rounded-2xl border border-v2-rule bg-white p-6 sm:p-7">
          <div className="flex items-center justify-between gap-3 border-b border-v2-rule pb-5">
            <span className="text-sm font-bold text-v2-green">{when}</span>
            <span className="text-sm font-bold text-v2-ink-3 tabular-nums">0{index + 1}</span>
          </div>
          <h3 className="mt-6 text-2xl leading-tight font-extrabold tracking-[-0.03em]">{title}</h3>
          <p className="mt-3 mb-7 text-base text-v2-ink-2">{body}</p>
          <p className="mt-auto flex items-center gap-3 rounded-lg bg-v2-green-soft px-4 py-3 text-sm font-bold text-v2-forest">
            <Icon size={20} className="shrink-0 text-v2-green" aria-hidden="true" />{proof}
          </p>
        </li>
      ))}
    </ol>
  );
}
