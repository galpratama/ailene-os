import {
  hkTransformationCase as hk,
  hkTransformationImage,
} from "@/lib/biz-hutama-karya";
import { SolutionSectionBIZ } from "@/components/elements/SolutionContentBIZ";
import Image from "next/image";

const photos = [
  {
    file: "stage-belajar.webp",
    alt: "Peserta Divisi Human Capital mengikuti kelas AI for Work",
  },
  {
    file: "stage-membangun.webp",
    alt: "Peserta membangun alat kerja dengan laptop di kelas",
  },
  { file: "stage-membuktikan.webp", alt: "Sesi presentasi di Capstone Day" },
];

export default function HutamaKaryaJourneyBIZ() {
  return (
    <SolutionSectionBIZ
      title="Yang kami kerjakan"
      copy="Ailene tidak berhenti di kelas. Peran kami memicu dan mendampingi inovasi di dalam tim, sampai hasilnya dipakai dan bisa diukur."
      id="work-h"
    >
      <div className="psteps">
        {hk.journey.map((step, i) => (
          <figure className="pstep" key={step.title}>
            <div className="ph">
              <Image
                src={hkTransformationImage(photos[i].file)}
                alt={photos[i].alt}
                width={1600}
                height={1200}
                sizes="(min-width: 901px) 30vw, 90vw"
              />
            </div>
            <figcaption>
              <span className="n" aria-hidden="true">
                {i + 1}
              </span>
              <h3>{step.title}</h3>
              <p>{step.copy}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </SolutionSectionBIZ>
  );
}
