const chat = [
  {
    from: "Finance Manager",
    time: "20.47",
    text: "Direksi tanya kenapa biaya logistik naik. Besok jam 9 harus ada jawabannya ya.",
    me: true,
  },
  {
    from: "FP&A",
    time: "20.52",
    text: "Siap, saya cari dulu di buku besar.",
  },
  {
    from: "Accounting",
    time: "21.03",
    text: "Angka di slide 7 kok beda sama Excel?",
  },
  {
    from: "FP&A",
    time: "21.04",
    text: "Itu masih versi Kamis. Tadi sore ada jurnal baru masuk.",
  },
  {
    from: "Accounting",
    time: "21.06",
    text: "Jadi yang dipakai file mana? FINAL atau FINAL_rev3?",
  },
];

export default function FinanceMonthEndBIZ() {
  return (
    <section className="month-end" aria-labelledby="month-end-h">
      <div className="wrap">
        <div>
          <h2 id="month-end-h">Jam 9 malam, laporannya masih direvisi.</h2>
          <p>
            Bukan karena timnya lambat. Sore tadi ada jurnal baru masuk, jadi
            angka di slide harus disalin ulang dari Excel. Sementara itu direksi
            menunggu jawaban kenapa biaya bulan ini naik.
          </p>
          <p>
            Bagian menyalin, membandingkan, dan menulis draf seperti ini bisa
            dibantu AI. Itu yang kami latihkan ke tim Anda, supaya waktunya
            kembali untuk mengecek angka dan mengambil keputusan.
          </p>
          <p>
            Kami tidak menjual lisensi AI. Tim Anda berlatih dengan tools yang
            sudah dipakai di kantor.
          </p>
        </div>
        <div className="glow-frame">
          <figure className="chat">
            <div className="chat-head">
              <b>Grup Finance</b>
              <span>Tanggal 5</span>
            </div>
            <ul>
              {chat.map(({ from, time, text, me }) => (
                <li key={time} className={me ? "me" : undefined}>
                  <b>
                    {from}
                    <time>{time}</time>
                  </b>
                  {text}
                </li>
              ))}
            </ul>
            <figcaption>Ilustrasi obrolan saat tutup buku</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
