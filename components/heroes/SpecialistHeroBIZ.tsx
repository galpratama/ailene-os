import "@/app/biz-solutions.css";
import { SolutionCrumbsBIZ } from "@/components/elements/SolutionContentBIZ";
import AppButton from "@/components/buttons/AppButton";

export default function SpecialistHeroBIZ() {
  return (
    <div className="biz-solutions">
      <section className="hero liquid">
        <div className="wrap">
          <SolutionCrumbsBIZ items={[["Per divisi", "/specialist"]]} />
          <div className="mt-7 max-w-220">
            <p className="kicker">Solusi per divisi</p>
            <h1 className="mt-3.5">Pekerjaan berbeda. Latihan juga.</h1>
            <p className="lead">
              Pilih divisi untuk melihat pekerjaan yang bisa dibantu AI, output
              yang dibawa pulang, dan cara mengecek hasilnya. Ailene membantu
              lewat konsultasi, training corporate, dan otomasi alur kerja,
              dengan tools yang sudah dipakai perusahaan Anda.
            </p>
            <div className="btns">
              <AppButton
                href="#pilih-divisi"
                variant="forestV2"
                size="cta"
                className="btn"
              >
                Pilih divisi Anda
              </AppButton>
              <AppButton
                href="#silabus"
                variant="outlineV2"
                size="cta"
                className="btn ghost"
              >
                Lihat silabus per divisi
              </AppButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
