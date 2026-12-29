import { IconArrowRight } from "@tabler/icons-react";

const readiness: [string, number][] = [
  ["Tim", 72],
  ["Data", 48],
  ["Aturan", 30],
];

// Illustrated deliverable of the 20-minute consultation; the values are examples, never client data.
export default function VisionBoardBIZ() {
  return (
    <div aria-hidden="true" className="rounded-lg border border-white/80 bg-v2-paper-2/80 p-2 pt-0 text-sm leading-[1.4] shadow-[0_28px_56px_-28px_rgb(10_32_22/0.5)]">
      <div className="flex items-center justify-between gap-3 px-2 py-3">
        <b className="text-[15px]">AI Vision Board</b>
        <span className="rounded-sm bg-white px-2 py-1 font-mono text-[11px] font-medium uppercase">Contoh</span>
      </div>
      <div className="rounded-md bg-white p-5 shadow-[0_2px_8px_-3px_rgb(10_32_22/0.3)]">
        <p className="mb-3.5 text-v2-ink-3">Kesiapan AI</p>
        <ul className="grid gap-3.5">
          {readiness.map(([label, width]) => (
            <li key={label} className="grid grid-cols-[56px_1fr] items-center gap-3">
              {label}
              <span className="h-1.5 rounded-full bg-v2-paper-3">
                <span className="block h-full rounded-full bg-v2-green" style={{ width: `${width}%` }} />
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-md bg-v2-lime-wash px-4 py-3.5">
          <span>
            <span className="block text-v2-ink-3">Mulai dari</span>
            <b>Laporan bulanan</b>
          </span>
          <IconArrowRight size={18} className="text-v2-green" />
          <span>
            <span className="block text-v2-ink-3">Langkah pertama</span>
            <b>Sesi 90 menit</b>
          </span>
        </div>
      </div>
    </div>
  );
}
