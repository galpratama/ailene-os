const levels = [
  { number: "04", name: "Hasil", question: "Target tim bergerak?", implementation: "Pantau indikator yang disepakati", tone: "bg-v2-lime text-v2-forest", width: "w-[46%]" },
  { number: "03", name: "Perilaku", question: "AI dipakai di pekerjaan?", implementation: "Cek workflow saat tindak lanjut", tone: "bg-v2-leaf text-v2-forest", width: "w-[64%]" },
  { number: "02", name: "Belajar", question: "Apa yang peserta kuasai?", implementation: "Lihat latihan dan asesmen", tone: "bg-v2-green text-v2-on-forest", width: "w-[82%]" },
  { number: "01", name: "Reaksi", question: "Sesi terasa relevan?", implementation: "Kumpulkan umpan balik peserta", tone: "bg-v2-on-forest text-v2-forest", width: "w-full" },
];

export default function FrameworkImpactBIZ() {
  return (
    <div className="grid items-center gap-10 min-[900px]:grid-cols-2 min-[900px]:gap-18">
      <figure className="rounded-2xl border border-v2-on-forest/15 bg-v2-forest-mid px-5 py-7 sm:p-9">
        <div className="mb-8 flex items-center justify-between gap-3 text-xs font-bold text-v2-on-forest/70">
          <span>Model Kirkpatrick</span><span>4 level evaluasi</span>
        </div>
        <div aria-hidden="true" className="flex flex-col items-center gap-2">
          {levels.map((level) => (
            <div key={level.number} className={`flex h-18 items-center justify-center gap-2 [clip-path:polygon(9%_0,91%_0,100%_100%,0_100%)] sm:h-22 ${level.width} ${level.tone}`}>
              <span className="text-xs font-bold opacity-70 tabular-nums">{level.number}</span>
              <span className="text-lg font-extrabold tracking-[-0.025em] sm:text-xl">{level.name}</span>
            </div>
          ))}
        </div>
        <figcaption className="mt-7 border-t border-v2-on-forest/15 pt-5 text-sm text-v2-on-forest/70">
          Target hasil disepakati lebih dulu. Bukti dikumpulkan sepanjang program.
        </figcaption>
      </figure>
      <ol aria-label="Yang ditinjau pada tiap level Kirkpatrick" className="border-t border-v2-on-forest/20">
        {levels.map((level) => (
          <li key={level.number} className="grid grid-cols-[32px_1fr] gap-4 border-b border-v2-on-forest/20 py-5 sm:py-6">
            <span className="pt-1 text-sm font-bold text-v2-lime tabular-nums">{level.number}</span>
            <div>
              <h3 className="text-xl font-extrabold tracking-[-0.025em]">{level.name}</h3>
              <p className="mt-1 text-base font-semibold">{level.question}</p>
              <p className="mt-2 text-sm text-v2-on-forest/70">{level.implementation}.</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
