const dimensions: [name: string, score: number][] = [
  ["Pengetahuan", 58],
  ["Keterampilan", 46],
  ["Kebiasaan", 40],
];
const chapters: [before: number, after: number][] = [
  [48, 76],
  [55, 80],
  [44, 72],
];

export default function LmsMeasureBIZ() {
  return (
    <section className="band alt" aria-labelledby="ukur-h">
      <div className="wrap lms-measure">
        <div>
          <h2 id="ukur-h">Skor per orang, dari hari pertama</h2>
          <p>
            Sebelum mulai, setiap karyawan mengisi pre-assessment: profil,
            skenario kerja, praktik, dan kebiasaan memakai AI. Hasilnya band 1
            sampai 5.
          </p>
          <p>
            Setelah itu, tiap chapter punya pre-test dan post-test. Jadi
            kelihatan siapa yang naik, dan materi mana yang perlu diulang.
          </p>
          <a className="lab-more" href="/framework">
            Baca kerangka pengukurannya
          </a>
        </div>
        <div className="job-art lms-measure-art" aria-hidden="true">
          <div className="halftone" />
          <div className="lms-win">
            <div className="lms-win-head">
              <b>Hasil pre-assessment</b>
              <em>Contoh</em>
            </div>
            <ol className="lms-band">
              {[1, 2, 3, 4, 5].map((band) => (
                <li
                  key={band}
                  className={
                    band === 2 ? "now" : band === 3 ? "target" : undefined
                  }
                >
                  <b>{band}</b>
                  {band === 2 && "Kini"}
                  {band === 3 && "Target"}
                </li>
              ))}
            </ol>
            <ul className="lms-dims">
              {dimensions.map(([name, score]) => (
                <li key={name}>
                  {name}
                  <i>
                    <i style={{ width: `${score}%` }} />
                  </i>
                  <b>{score}</b>
                </li>
              ))}
            </ul>
            <div className="lms-tests">
              <p>
                <span>Pre-test</span>
                <span>Post-test</span>
              </p>
              <ul>
                {chapters.map(([before, after], i) => (
                  <li key={i}>
                    <div>
                      <i style={{ height: `${before}%` }} />
                      <i style={{ height: `${after}%` }} />
                    </div>
                    Chapter {i + 1}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
