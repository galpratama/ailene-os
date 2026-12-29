import type { IndustryContent } from "@/lib/biz-industry";
import { ClipboardCheck } from "lucide-react";
import Image from "next/image";

// Unsplash photos (free license); the note is an example, never client data.
export default function IndustryPhotosBIZ({
  slug,
  photos,
  highlight,
}: {
  slug: string;
  photos: IndustryContent["photos"];
  highlight: IndustryContent["highlight"];
}) {
  return (
    <div className="ind-photos">
      {photos.map(([label, alt], i) => (
        <figure key={label}>
          <Image
            src={`/biz/industri/${slug}-${i + 1}.webp`}
            alt={alt}
            width={i ? 640 : 800}
            height={i ? 560 : 950}
            preload={i === 0}
          />
          <figcaption>{label}</figcaption>
        </figure>
      ))}
      <div className="win-note" aria-hidden="true">
        <b>
          <ClipboardCheck size={15} strokeWidth={2} />
          {highlight.title}
        </b>
        {highlight.text}
      </div>
    </div>
  );
}
