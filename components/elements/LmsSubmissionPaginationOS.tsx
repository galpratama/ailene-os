"use client";

import type { Metapaging } from "@/apis/api";
import AppButton from "@/components/buttons/AppButton";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function LmsSubmissionPaginationOS({ meta, page, onPageChange, isFetching }: { meta: Metapaging; page: number; onPageChange: (page: number) => void; isFetching: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500 dark:text-zinc-400">
      <p>{meta.total_data} submissions{meta.total_page > 0 && ` · Page ${meta.current_page} of ${meta.total_page}`}</p>
      {(meta.total_page > 1 || page > 1) && <div className="flex gap-2">
        <AppButton variant="outline" size="iconSm" aria-label="Previous submission page" disabled={isFetching || page <= 1} onClick={() => onPageChange(page - 1)}><ChevronLeft size={15} /></AppButton>
        <AppButton variant="outline" size="iconSm" aria-label="Next submission page" disabled={isFetching || page >= meta.total_page} onClick={() => onPageChange(page + 1)}><ChevronRight size={15} /></AppButton>
      </div>}
    </div>
  );
}
