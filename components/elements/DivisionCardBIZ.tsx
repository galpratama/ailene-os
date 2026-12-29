import type { DivisionSolution } from "@/lib/biz-solutions";
import { getSpecialistContent } from "@/lib/biz-specialist";
import { ArrowRight } from "lucide-react";
import Image from "next/image";

export default function DivisionCardBIZ({
  division: d,
  copy,
}: {
  division: DivisionSolution;
  copy?: string;
}) {
  return (
    <a className="div-card" href={`/specialist/${d.slug}`}>
      <Image
        src={`/biz/specialist/${d.slug}.webp`}
        alt=""
        width={960}
        height={getSpecialistContent(d.slug).grounded ? 1248 : 1120}
      />
      <h3>{d.short}</h3>
      {copy && <p>{copy}</p>}
      <span>
        Lihat {d.acts.length} pekerjaan
        <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
      </span>
    </a>
  );
}
