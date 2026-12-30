import "@/app/biz-solutions.css";
import "@/app/biz-specialist.css";
import "@/app/biz-industry.css";
import "@/app/biz-lms.css";
import AppButton from "@/components/buttons/AppButton";
import ConsultButtonV2BIZ from "@/components/buttons/ConsultButtonV2BIZ";
import ShellV2BIZ from "@/components/elements/ShellV2BIZ";
import {
  SolutionCrumbsBIZ,
  SolutionFAQBIZ,
} from "@/components/elements/SolutionContentBIZ";
import LeadFormV2BIZ from "@/components/static-sections/LeadFormV2BIZ";
import LmsFlowBIZ from "@/components/static-sections/LmsFlowBIZ";
import LmsMeasureBIZ from "@/components/static-sections/LmsMeasureBIZ";
import LmsRolesBIZ from "@/components/static-sections/LmsRolesBIZ";
import SolutionCTABIZ from "@/components/static-sections/SolutionCTABIZ";
import SpecialistStoryBIZ from "@/components/static-sections/SpecialistStoryBIZ";
import { hostGrotesk } from "@/lib/biz-fonts";
import Image from "next/image";

const sheet: [name: string, attended: string, uses: string, proof: string][] = [
  ["Rina, Finance", "Hadir", "Ya", "ada di chat"],
  ["Dimas, Sales", "Hadir", "?", ""],
  ["Andi, Operations", "Hadir", "Tanya Bu Sari", ""],
  ["Putri, HR", "Izin", "Ya?", "file hilang"],
  ["Bayu, Finance", "Hadir", "?", ""],
];

const faq = [
  [
    "Apakah perlu memasang aplikasi?",
    "Tidak. LMS dibuka lewat browser, di laptop atau HP. Karyawan masuk dengan akun Google atau email dan password.",
  ],
  [
    "Siapa yang bisa melihat skor karyawan?",
    "Karyawan melihat skornya sendiri. Champion melihat anggota timnya saja. HC dan Direksi melihat semua departemen.",
  ],
  [
    "Bagaimana kalau use case-nya ditolak champion?",
    "Dikembalikan ke karyawan dengan catatan, lalu bisa diperbaiki dan dikirim ulang. Yang belum diterima tidak dihitung sebagai hasil.",
  ],
  [
    "Apakah data perusahaan ikut masuk ke LMS?",
    "Contoh pekerjaan harus disamarkan dulu. Sebelum mengirim, karyawan diminta memastikan tidak ada data sensitif di dalamnya.",
  ],
  [
    "Apakah materinya bisa disesuaikan?",
    "Bisa. Chapter, materi, tes, dan tugasnya disusun per program, mengikuti pekerjaan divisi yang ikut.",
  ],
  [
    "Tools AI apa yang dipakai di latihan?",
    "Yang sudah dipakai kantor Anda, seperti Copilot, Gemini, ChatGPT, atau Claude. LMS mencatat hasil kerjanya, apa pun tools-nya.",
  ],
];

export default function LmsPageV2BIZ() {
  return (
    <ShellV2BIZ
      page="lms"
      className={`biz-theme-specialist ${hostGrotesk.variable}`}
    >
      <div className="biz-solutions">
        <section className="hero liquid">
          <div className="grain" aria-hidden="true" />
          <div className="wrap">
            <SolutionCrumbsBIZ items={[["LMS", "/lms"]]} />
            <div className="hero-grid lms-hero">
              <div>
                <h1>
                  <span className="h1-pre">LMS perusahaan</span>
                  Kelihatan siapa yang benar-benar pakai AI.
                </h1>
                <p className="who">
                  Karyawan belajar dan mengirim hasil kerjanya di sini. Champion
                  memeriksa. Direksi melihat perkembangannya per departemen.
                </p>
                <div className="btns">
                  <ConsultButtonV2BIZ
                    preselect={{ program: "lms" }}
                    placement="lms"
                    className="btn"
                  >
                    Minta demo LMS
                  </ConsultButtonV2BIZ>
                  <AppButton
                    href="#peran"
                    variant="outlineV2"
                    size="cta"
                    className="btn ghost"
                  >
                    Lihat isinya
                  </AppButton>
                </div>
              </div>
              <Image
                className="hero-art float"
                src="/biz/v2/lms-hero.webp"
                alt=""
                width={1400}
                height={1200}
                preload
              />
            </div>
          </div>
        </section>
        <SpecialistStoryBIZ
          title="“Yang sudah pakai AI berapa orang?” Sebentar, cek Excel dulu."
          copy={[
            "Daftar hadir ada di satu file, nilainya di file lain, hasil kerjanya di chat. Setiap kali Direksi bertanya, HC merekap lagi dari awal.",
            "Di LMS, belajar, hasil kerja, dan pemeriksaannya ada di satu tempat. Kalau ditanya, tinggal dibuka.",
          ]}
        >
          <figure className="chat lms-sheet">
            <div className="chat-head">
              <b>Rekap Training AI_FINAL_rev3</b>
              <span>Diubah 3 minggu lalu</span>
            </div>
            <table>
              <thead>
                <tr>
                  <th scope="col">Nama</th>
                  <th scope="col">Training</th>
                  <th scope="col">Masih pakai AI?</th>
                  <th scope="col">Hasilnya</th>
                </tr>
              </thead>
              <tbody>
                {sheet.map(([name, attended, uses, proof]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td>{attended}</td>
                    <td className={uses === "Ya" ? undefined : "warn"}>
                      {uses}
                    </td>
                    <td>{proof}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <figcaption>Ilustrasi rekap yang dikerjakan manual</figcaption>
          </figure>
        </SpecialistStoryBIZ>
        <LmsRolesBIZ />
        <LmsFlowBIZ />
        <LmsMeasureBIZ />
        <SolutionFAQBIZ faq={faq} tone="" />
        <section className="band tight lms-more" aria-label="Lihat juga">
          <div className="wrap">
            <div className="tiles ind-more">
              <a className="tile" href="/sprint">
                <h3>Transformation Sprint</h3>
                <p>
                  Program 10 minggu yang memakai LMS ini, dari pengukuran awal
                  sampai Demo Day.
                </p>
                <span className="go">Lihat jadwalnya</span>
              </a>
              <a className="tile" href="/governance">
                <h3>Keamanan data</h3>
                <p>
                  NDA, DPA, dan aturan pemakaian AI yang bisa dibaca tim IT dan
                  Legal Anda.
                </p>
                <span className="go">Lihat aturannya</span>
              </a>
            </div>
          </div>
        </section>
        <SolutionCTABIZ
          title="Mau lihat langsung isinya?"
          body="Dalam 20 menit, kami tunjukkan tampilan karyawan, champion, dan Direksi, lalu kita bahas yang cocok untuk tim Anda."
          ctaId="lms"
        />
      </div>
      <LeadFormV2BIZ />
    </ShellV2BIZ>
  );
}
