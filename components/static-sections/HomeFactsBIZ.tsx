const PWC =
  "https://www.pwc.com/id/en/media-centre/press-release/2026/indonesian/hopes-and-fears-2025-indonesia.html";

const habits: [value: number, text: string][] = [
  [69, "pernah memakai AI untuk pekerjaan, setahun terakhir"],
  [16, "memakai GenAI setiap hari"],
];
const facts: [value: string, text: string, source: string][] = [
  [
    "63%",
    "pemberi kerja menyebut kesenjangan keterampilan sebagai penghambat utama.",
    "WEF Future of Jobs, 2025",
  ],
  [
    "19%",
    "perusahaan yang benar-benar siap memanfaatkan AI.",
    "Cisco AI Readiness Index, 2024",
  ],
];

export default function HomeFactsBIZ() {
  return (
    <section className="home-figures" aria-label="Data pemakaian AI">
      <div className="wrap">
        <div className="home-facts">
          <div className="home-habit">
            <div className="halftone" aria-hidden="true" />
            {habits.map(([value, text]) => (
              <p key={value}>
                <strong>{value}%</strong>
                <span>{text}</span>
                <i aria-hidden="true">
                  <i style={{ width: `${value}%` }} />
                </i>
              </p>
            ))}
            <a href={PWC} target="_blank" rel="noopener noreferrer">
              PwC Hopes and Fears 2025, Indonesia
            </a>
          </div>
          {facts.map(([value, text, source]) => (
            <div className="return" key={value}>
              <small>{source}</small>
              <strong>{value}</strong>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
