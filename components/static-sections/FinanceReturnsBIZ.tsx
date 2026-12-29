const BCG_2025 =
  "https://www.bcg.com/publications/2025/how-finance-leaders-can-get-roi-from-ai";
const BCG_2026 =
  "https://www.bcg.com/publications/2026/how-ai-first-chief-financial-officers-turn-investment-into-value";
const QUOTE_URL =
  "https://www.cfodive.com/news/cfos-eye-ai-margin-ahead-2027-zuora-cofo-tech-roi/885949/";

const returns = [
  {
    value: "20%+",
    text: "ROI AI yang dicapai satu dari lima tim finance. Nilai tengahnya baru 10%. Yang hasilnya tinggi mengejar hasil cepat dulu dan rutin menghitungnya.",
    source: "BCG, 280+ eksekutif finance, 2025",
    url: BCG_2025,
  },
  {
    value: "30%+",
    text: "kapasitas tim finance kembali untuk memberi masukan ke bisnis.",
    source: "Klien BCG, 2026",
    url: BCG_2026,
  },
  {
    value: "50%",
    text: "lebih singkat waktu membuat laporan di satu perusahaan.",
    source: "Studi kasus BCG, 2025",
    url: BCG_2025,
  },
];

export default function FinanceReturnsBIZ() {
  return (
    <section className="band" aria-labelledby="returns-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="returns-h">ROI-nya ada, asal hasilnya dihitung</h2>
        </div>
        <div className="returns">
          <figure>
            <div className="halftone" aria-hidden="true" />
            <blockquote cite={QUOTE_URL} lang="en">
              “So people are absolutely saying, ‘all right, I’m investing in
              this, and there’s a lot of really cool things, but I’ve got to be
              able to show that it’s either helping me monetize or it’s driving
              efficiency.’”
            </blockquote>
            <figcaption>
              <b>Todd McElhatton</b>
              <span>Chief Operating and Financial Officer, Zuora</span>
              <span>
                <a href={QUOTE_URL} target="_blank" rel="noopener noreferrer">
                  CFO Dive, 15 Desember 2026
                </a>
              </span>
            </figcaption>
          </figure>
          {returns.map(({ value, text, source, url }) => (
            <div className="return" key={value}>
              <a href={url} target="_blank" rel="noopener noreferrer">
                {source}
              </a>
              <strong>{value}</strong>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <p className="muted small mt-5.5">
          Angka dan kutipan di atas dari sumber luar, bukan hasil klien Ailene.
        </p>
      </div>
    </section>
  );
}
