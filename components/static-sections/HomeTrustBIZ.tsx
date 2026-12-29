import { ShieldCheck } from "lucide-react";
import Image from "next/image";

const people = [
  {
    name: "Galih Pratama",
    role: "Lead Trainer",
    src: "/biz/photos/trainer-galih.webp",
  },
  {
    name: "Raymond Chin",
    role: "Strategy & leadership",
    src: "/biz/photos/trainer-raymond.webp",
  },
];

// The four Kirkpatrick levels, drawn as steps.
const levels = [
  { name: "Reaksi", text: "Kelasnya berguna" },
  { name: "Belajar", text: "Kemampuannya naik" },
  { name: "Perilaku", text: "Dipakai saat bekerja" },
  { name: "Hasil", text: "Jam yang dihemat" },
];

const rules = [
  "Kebijakan penggunaan AI selaras UU PDP.",
  "Bekerja dengan AI yang sudah Anda bayar.",
  "Data disamarkan di setiap lab.",
  "NDA dan DPA ditandatangani sebelum hari pertama.",
];

export default function HomeTrustBIZ() {
  return (
    <section className="band alt" id="klien" aria-labelledby="trust-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="trust-h">Dipercaya perusahaan terkemuka Indonesia</h2>
          <p>
            Sesi kepemimpinan dan tenaga kerja untuk perusahaan multinasional,
            perusahaan terbuka, dan BUMN.
          </p>
        </div>
        <div className="end-trust">
          <figure className="end-photo">
            <Image
              src="/biz/v2/session-group.webp"
              alt="Peserta sesi pelatihan Ailene berfoto bersama"
              width={771}
              height={717}
            />
            <figcaption>Peserta sesi bersama Ailene</figcaption>
          </figure>
          <ul className="end-people">
            {people.map(({ name, role, src }) => (
              <li key={name}>
                <Image src={src} alt="" width={800} height={1000} />
                <b>{name}</b>
                <span>{role}</span>
              </li>
            ))}
            <li className="more">
              <div className="halftone" aria-hidden="true" />
              <b>Adythia Pratama</b>
              <span>AI for Marketing & Growth</span>
              <b>Spesialis lain</b>
              <span>Per industri dan fungsi</span>
            </li>
          </ul>
          <div className="end-method">
            <div>
              <h3>Diukur sampai jam yang dihemat</h3>
              <p>
                Setiap karyawan dinilai dengan CFTE AI Proficiency Framework.
                Hasilnya diukur di empat level Kirkpatrick.
              </p>
            </div>
            <ol>
              {levels.map(({ name, text }) => (
                <li key={name}>
                  <i aria-hidden="true" />
                  <b>{name}</b>
                  {text}
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="ind-guard end-guard">
          <div className="halftone" aria-hidden="true" />
          <div>
            <h2>Data perusahaan Anda tetap aman</h2>
            <p>
              Aturannya disepakati sebelum kelas pertama. Lengkapnya ada di{" "}
              <a href="/governance">Keamanan data</a>.
            </p>
          </div>
          <ul>
            {rules.map((rule) => (
              <li key={rule}>
                <ShieldCheck size={20} strokeWidth={1.75} aria-hidden="true" />
                {rule}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
