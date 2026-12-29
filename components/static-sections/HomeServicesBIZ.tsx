"use client";

import SpecialistMockupBIZ from "@/components/elements/SpecialistMockupBIZ";
import {
  preselectLeadForm,
  V2_FORM_ANCHOR,
  type ServiceInterest,
} from "@/lib/biz-home-v2";
import type { SpecialistWindow } from "@/lib/biz-specialist";
import { trackCTAClick } from "@/lib/conversion";
import { IconArrowRight } from "@tabler/icons-react";

const services: {
  name: string;
  what: string;
  detail: string;
  go: string;
  interest?: ServiceInterest;
  window: SpecialistWindow;
}[] = [
  {
    name: "Consult",
    what: "Temukan di mana AI paling cepat memberi hasil, dalam 2 minggu.",
    detail:
      "Ailene Score, use case teratas berdasarkan ROI, kebijakan AI sesuai UU PDP, dan roadmap 12 bulan.",
    go: "Bahas Ailene Readiness",
    interest: "consult",
    window: {
      title: "Ailene Score",
      sub: "Terendah dulu",
      badge: "41 / 100",
      body: {
        kind: "rank",
        rows: [
          ["Tata kelola", 33, "33"],
          ["Keterampilan", 38, "38"],
          ["Pemakaian", 41, "41"],
          ["Strategi", 52, "52"],
        ],
      },
      note: {
        icon: "search",
        title: "Mulai dari laporan bulanan",
        text: "Berulang tiap bulan, dan datanya sudah ada.",
        foot: "Dipilih berdasarkan ROI",
      },
    },
  },
  {
    name: "Train",
    what: "Dari Komisaris sampai tim, dilatih pada pekerjaan nyata.",
    detail:
      "Tiap level punya materinya sendiri. Program lengkapnya Transformation Sprint, 10 minggu.",
    go: "Bahas program pelatihan",
    interest: "train",
    window: {
      title: "Program per level",
      sub: "Satu perusahaan",
      badge: "4 jalur",
      body: {
        kind: "rows",
        rows: [
          ["Komisaris", "2 jam", "Arah dan risiko"],
          ["Direksi", "Setengah hari", "Keputusan"],
          ["Manajer", "1 hari", "Use case tim"],
          ["Tim", "Per peran", "Praktik"],
        ],
      },
    },
  },
  {
    name: "Automate",
    what: "Yang sudah terbukti, jadi alur kerja harian.",
    detail:
      "Kami bangun di sistem Anda. Manusia tetap memegang keputusan, dan setiap langkah ada jejaknya.",
    go: "Bahas Ailene Automate",
    interest: "automate",
    window: {
      title: "Alur invoice",
      sub: "Hari ini",
      badge: "1 menunggu",
      chip: "Email supplier",
      body: {
        kind: "steps",
        rows: [
          ["Invoice masuk", "Sistem", "08.02", true],
          ["Dicocokkan dengan PO", "AI", "08.03", true],
          ["Setujui pengecualian", "Manusia", "Cek"],
          ["Masuk ERP", "Sistem", "Nanti"],
        ],
      },
    },
  },
  {
    name: "Prove",
    what: "Hasilnya dilaporkan tiap kuartal, per divisi.",
    detail:
      "Skor tiap karyawan, use case yang terverifikasi, dan jam yang dihemat, dalam satu halaman untuk Direksi.",
    go: "Lihat contoh Rapor AI",
    window: {
      title: "Rapor AI",
      sub: "Kuartal IV",
      badge: "Terverifikasi",
      body: {
        kind: "report",
        headline: "1.240 jam dihemat per bulan",
        bars: [6, 22, 60, 100],
        figures: [
          ["Aktif mingguan", "56%"],
          ["Ailene Score", "59"],
          ["Legal", "Berisiko", true],
        ],
      },
    },
  },
];

export default function HomeServicesBIZ() {
  return (
    <section className="band" id="layanan" aria-labelledby="home-services-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="home-services-h">Mulai dari mana pun, ujungnya angka</h2>
          <p>
            Empat layanan dalam satu sistem, dari diagnosis sampai laporan ke
            Direksi.
          </p>
        </div>
        <div className="jobs home-services">
          {services.map(({ name, what, detail, go, interest, window }, i) => (
            <article
              className="job"
              id={`layanan-${name.toLowerCase()}`}
              key={name}
            >
              <div className="job-txt">
                <p className="job-no">0{i + 1}</p>
                <h3>{name}</h3>
                <p>{what}</p>
              </div>
              <div className="job-art" aria-hidden="true">
                <div className="halftone" />
                <SpecialistMockupBIZ window={window} />
              </div>
              <div className="job-foot">
                <p>{detail}</p>
                <a
                  href={interest ? `#${V2_FORM_ANCHOR}` : "#rapor"}
                  onClick={() => {
                    trackCTAClick({ placement: "solution" });
                    if (interest) preselectLeadForm({ interest });
                  }}
                >
                  {go}
                  <IconArrowRight size={17} aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
        <p className="muted small mt-5.5">
          Isi gambar di tiap kartu hanya contoh.
        </p>
      </div>
    </section>
  );
}
