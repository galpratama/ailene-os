import type { IndustrySolution } from "@/lib/biz-solutions";
import { ArrowRight } from "lucide-react";
import Image from "next/image";

export default function IndustryCardBIZ({
  industry: i,
  copy,
  preload = false,
}: {
  industry: IndustrySolution;
  copy?: string;
  preload?: boolean;
}) {
  return (
    <a className="ind-card" href={`/industri/${i.slug}`}>
      <Image
        src={`/biz/industri/${i.slug}-1.webp`}
        alt=""
        width={800}
        height={950}
        preload={preload}
      />
      <h3>{i.name}</h3>
      {copy && <p>{copy}</p>}
      <span>
        Lihat {i.uses.length} pekerjaan
        <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
      </span>
    </a>
  );
}
