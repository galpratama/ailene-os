import DivisionCardBIZ from "@/components/elements/DivisionCardBIZ";
import { solutionDivisions } from "@/lib/biz-solutions";

// Rows of two, three and four cards; only the first five have room for a line of copy.
const cards: [slug: string, copy?: string][] = [
  ["human-capital", "Rekrutmen, onboarding, dan pertanyaan kebijakan."],
  ["finance", "Laporan direksi, selisih anggaran, dan tutup buku."],
  ["marketing", "Iklan, video pendek, dan konten dari satu brief."],
  ["sales", "Riset akun, proposal, dan catatan CRM."],
  ["operations", "Laporan lapangan, SOP, dan penawaran vendor."],
  ["executive"],
  ["legal"],
  ["it"],
  ["customer-service"],
];

export default function HomeDivisionsBIZ() {
  return (
    <section className="band alt" id="specialist" aria-labelledby="home-div-h">
      <div className="wrap">
        <div className="sec-head home-head">
          <h2 id="home-div-h">Latihannya mengikuti pekerjaan tiap divisi</h2>
          <p>
            Pilih divisi Anda. Setiap jalur memakai tugas, tools, dan risiko
            kerjanya sendiri.
          </p>
          <a className="home-more" href="/specialist">
            Lihat semua divisi
          </a>
        </div>
        <ul className="home-divs">
          {cards.map(([slug, copy]) => (
            <li key={slug}>
              <DivisionCardBIZ
                division={solutionDivisions.find((d) => d.slug === slug)!}
                copy={copy}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
