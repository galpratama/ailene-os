const LAW_URL =
  "https://jdih.komdigi.go.id/produk_hukum/view/id/832/t/undang-undang-nomor-27-tahun-2022";

// Quoted from the official PDF of UU 27/2022 (JDIH Kemenkeu), read on 30 December 2026.
const articles: { article: string; quote: string; practice: string }[] = [
  {
    article: "Pasal 51 ayat (1)",
    quote:
      "Dalam hal Pengendali Data Pribadi menunjuk Prosesor Data Pribadi, Prosesor Data Pribadi wajib melakukan pemrosesan Data Pribadi berdasarkan perintah Pengendali Data Pribadi.",
    practice:
      "Perusahaan Anda yang menentukan data apa yang boleh dipakai dan untuk apa. Ini disepakati sebelum kelas pertama.",
  },
  {
    article: "Pasal 36",
    quote:
      "Dalam melakukan pemrosesan Data Pribadi, Pengendali Data Pribadi wajib menjaga kerahasiaan Data Pribadi.",
    practice:
      "NDA dan DPA ditandatangani sebelum ada data yang berpindah tangan. Kewajiban ini juga berlaku untuk prosesor (Pasal 52).",
  },
  {
    article: "Pasal 39 ayat (1)",
    quote:
      "Pengendali Data Pribadi wajib mencegah Data Pribadi diakses secara tidak sah.",
    practice:
      "Latihan memakai data yang disamarkan, di akun AI perusahaan. Akun pribadi tidak dipakai.",
  },
];

export default function GovernanceLawBIZ() {
  return (
    <section className="band" aria-labelledby="uu-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="uu-h">Yang diminta UU PDP, dan yang kita lakukan</h2>
          <p>
            Tiga pasal yang paling dekat dengan training AI. Pengendali adalah
            perusahaan Anda, prosesor adalah pihak yang memproses data atas
            perintah Anda.
          </p>
        </div>
        <div className="gov-law">
          {articles.map(({ article, quote, practice }) => (
            <article key={article}>
              <h3>{article}</h3>
              <blockquote cite={LAW_URL}>{quote}</blockquote>
              <p>
                <b>Di program kita</b>
                {practice}
              </p>
            </article>
          ))}
        </div>
        <p className="muted small mt-5.5">
          Kutipan dari{" "}
          <a href={LAW_URL} target="_blank" rel="noopener noreferrer">
            UU Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi
          </a>
          . Ringkasan ini bukan nasihat hukum. Tim Legal Anda tetap yang
          memutuskan.
        </p>
      </div>
    </section>
  );
}
