import type { KnowledgeItemListItem } from "@/apis/knowledge";
import { KNOWLEDGE_TYPE_LABELS, knowledgeItemPath } from "@/lib/knowledge";
import { ArrowUpRight, FileCode2, MessageSquareText } from "lucide-react";
import Link from "next/link";

export default function KnowledgeCardBIZ({ item }: { item: KnowledgeItemListItem }) {
  const Icon = item.type === "skill" ? FileCode2 : MessageSquareText;

  return (
    <Link
      href={knowledgeItemPath(item.slug)}
      className="group flex h-full flex-col rounded-2xl border border-biz-line bg-white p-5 transition-[border-color,box-shadow] hover:border-biz-forest-light/40 hover:shadow-[0_18px_45px_-30px_rgb(1_30_22/0.35)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-biz-forest sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${item.type === "skill" ? "bg-biz-mint text-biz-forest" : "bg-biz-sage text-biz-forest-light"}`}>
          <Icon size={13} aria-hidden="true" />
          {KNOWLEDGE_TYPE_LABELS[item.type]}
        </span>
        <span className="tracking-[0.1em] text-biz-muted uppercase">{item.division.name}</span>
      </div>
      <h3 className="mt-4 text-[22px] leading-[1.16] font-medium tracking-[-0.04em] text-balance text-biz-forest">{item.title}</h3>
      <p className="mt-3 line-clamp-3 text-sm leading-[1.7] text-biz-copy">{item.summary}</p>
      <div className="mt-auto flex items-end justify-end pt-6">
        <ArrowUpRight size={20} aria-hidden="true" className="shrink-0 text-biz-forest transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </div>
    </Link>
  );
}
