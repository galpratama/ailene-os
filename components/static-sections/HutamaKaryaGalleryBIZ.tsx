import { hkTransformationImage } from "@/lib/biz-hutama-karya";
import { SolutionSectionBIZ } from "@/components/elements/SolutionContentBIZ";
import Image from "next/image";

const photos = [
  {
    file: "galeri-capstone-layar.webp",
    caption: "Layar pembuka Capstone Day AI Transformation 2026",
  },
  { file: "galeri-kelas.webp", caption: "Suasana kelas Divisi Human Capital" },
  { file: "galeri-presentasi.webp", caption: "Sesi presentasi di kelas" },
];

export default function HutamaKaryaGalleryBIZ() {
  return (
    <SolutionSectionBIZ title="Dari kelas sampai Capstone Day" id="gal-h">
      <div className="pgal">
        {photos.map((photo) => (
          <figure key={photo.file}>
            <Image
              src={hkTransformationImage(photo.file)}
              alt={photo.caption}
              width={1600}
              height={1200}
              sizes="(min-width: 761px) 30vw, 90vw"
            />
            <figcaption>{photo.caption}</figcaption>
          </figure>
        ))}
      </div>
    </SolutionSectionBIZ>
  );
}
