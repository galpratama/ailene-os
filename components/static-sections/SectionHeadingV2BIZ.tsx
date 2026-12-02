import { V2_H2, V2_LEAD } from "@/lib/biz-home-v2";

export default function SectionHeadingV2BIZ({
  id, eyebrow, title, copy,
}: {
  id: string;
  eyebrow: string;
  title: string;
  copy: string;
}) {
  return (
    <div className="mb-10 max-w-200 sm:mb-14">
      <p className="mb-4 text-sm font-bold text-v2-green">{eyebrow}</p>
      <h2 id={id} className={V2_H2}>{title}</h2>
      <p className={`${V2_LEAD} mt-5`}>{copy}</p>
    </div>
  );
}
