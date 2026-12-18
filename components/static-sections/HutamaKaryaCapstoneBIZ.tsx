import {
  hkTransformationCase as hk,
  hkTransformationImage,
} from "@/lib/biz-hutama-karya";
import Image from "next/image";

export default function HutamaKaryaCapstoneBIZ() {
  return (
    <section className="band alt" id="capstone" aria-labelledby="cap-h">
      <div className="wrap split">
        <div className="sec-head !m-0">
          <h2 id="cap-h">Capstone Day</h2>
          <p>
            Penutup program AI Transformation 2026. Peserta mempresentasikan
            alat buatannya, lengkap dengan angka sebelum dan sesudah, lalu
            dinilai dengan rubrik yang sama. Tiga proyek terbaik diumumkan di
            depan seluruh peserta dan pimpinan.
          </p>
          <div className="awards">
            {hk.awards.map((award) => (
              <div className="award" key={award}>
                <span className="medal" aria-hidden="true" />
                <b>{award}</b>
              </div>
            ))}
          </div>
        </div>
        <figure className="photo">
          <div className="frame">
            <Image
              src={hkTransformationImage("capstone-day.webp")}
              alt="Pemenang Capstone Day AI Transformation 2026 bersama pimpinan Divisi Human Capital Hutama Karya"
              width={1600}
              height={1200}
              sizes="(min-width: 861px) 55vw, 90vw"
            />
          </div>
          <figcaption>
            Capstone Day, AI Transformation 2026. Nama dan skor peserta
            disamarkan.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
