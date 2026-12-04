"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { listManualQuotations, listQuotationInputs } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import type { ApiList } from "@/apis/api";

function nextPage<T>(last: ApiList<T>) {
  return last.metapaging.current_page < last.metapaging.total_page
    ? last.metapaging.current_page + 1
    : undefined;
}
export function useManualQuotations(enabled: boolean, pipelineId?: number) {
  const query = useInfiniteQuery({
    queryKey: ["quotations", "manual", pipelineId ?? "all"],
    enabled,
    initialPageParam: 1,
    queryFn: async ({ pageParam }) =>
      requireApiData(
        await listManualQuotations({
          pipeline_id: pipelineId,
          page: pageParam,
          page_size: 30,
        }),
      ),
    getNextPageParam: nextPage,
  });
  return {
    ...query,
    rows: query.data?.pages.flatMap((page) => page.list) ?? [],
  };
}
export function useQuotationInputs(pipelineId: number, enabled: boolean) {
  const query = useInfiniteQuery({
    queryKey: ["quotation-inputs", pipelineId],
    enabled,
    initialPageParam: 1,
    queryFn: async ({ pageParam }) =>
      requireApiData(
        await listQuotationInputs({
          pipeline_id: pipelineId,
          page: pageParam,
          page_size: 100,
        }),
      ),
    getNextPageParam: nextPage,
  });
  return {
    ...query,
    rows: query.data?.pages.flatMap((page) => page.list) ?? [],
  };
}
