interface SprintTask {
  weeks: [from: number, to: number];
  title: string;
  copy: string;
}

const lanes: { who: string; note: string; tasks: SprintTask[] }[] = [
  {
    who: "Peserta",
    note: "Mulai 15 orang",
    tasks: [
      {
        weeks: [1, 2],
        title: "Diukur dulu",
        copy: "Assessment kesiapan per orang.",
      },
      {
        weeks: [3, 9],
        title: "Delapan lab",
        copy: "Praktik di pekerjaan sendiri, lalu kirim use case-nya ke LMS perusahaan.",
      },
      { weeks: [10, 10], title: "Demo Day", copy: "Presentasi ke Direksi." },
    ],
  },
  {
    who: "Champion",
    note: "1 untuk tiap 15 orang",
    tasks: [
      {
        weeks: [1, 2],
        title: "Dipilih",
        copy: "Dari karyawan Anda sendiri.",
      },
      {
        weeks: [3, 9],
        title: "Membimbing dan memeriksa",
        copy: "Setiap use case diperiksa dulu, baru jam yang dihemat ikut dihitung.",
      },
    ],
  },
  {
    who: "Direksi",
    note: "Hadir di awal dan akhir",
    tasks: [
      {
        weeks: [1, 2],
        title: "Sepakati target",
        copy: "Satu sesi, target per divisi.",
      },
      {
        weeks: [10, 10],
        title: "Lihat hasil",
        copy: "Lewat Rapor AI pertama.",
      },
    ],
  },
];

const label = ([from, to]: SprintTask["weeks"]) =>
  from === to ? `Minggu ${from}` : `Minggu ${from}–${to}`;

export default function SprintBoardBIZ() {
  return (
    <section className="band alt" id="jadwal" aria-labelledby="jadwal-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="jadwal-h">Dari minggu pertama sampai Demo Day</h2>
          <p>
            Pekerjaan sehari-hari tetap jalan. Latihannya memang memakai
            pekerjaan itu.
          </p>
        </div>
        <div className="sprint-board">
          <ol className="sprint-weeks" aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => (
              <li key={i}>{i + 1}</li>
            ))}
          </ol>
          {lanes.map(({ who, note, tasks }) => (
            <div className="sprint-lane" key={who}>
              <div>
                <h3>{who}</h3>
                <p>{note}</p>
              </div>
              <ul>
                {tasks.map(({ weeks, title, copy }) => (
                  <li key={title} data-phase={weeks[0]}>
                    <span>{label(weeks)}</span>
                    <b>{title}</b>
                    <p>{copy}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
