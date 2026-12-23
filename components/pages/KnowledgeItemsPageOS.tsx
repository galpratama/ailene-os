"use client";

import AppButton from "@/components/buttons/AppButton";
import AppInput from "@/components/fields/AppInput";
import AppSelect, { AppSelectOption } from "@/components/fields/AppSelect";
import KnowledgeDivisionFormOS from "@/components/forms/KnowledgeDivisionFormOS";
import ArticleStatusLabel from "@/components/labels/ArticleStatusLabel";
import KnowledgeTypeLabel from "@/components/labels/KnowledgeTypeLabel";
import AlertConfirmationOS from "@/components/modals/AlertConfirmationOS";
import AppPaginationOS from "@/components/navigations/AppPaginationOS";
import PageHeaderOS from "@/components/navigations/PageHeaderOS";
import type { KnowledgeDivisionData, KnowledgeItemListItem } from "@/apis/knowledge";
import { deleteKnowledgeItem } from "@/lib/actions";
import { formatArticleDate } from "@/lib/article";
import { KNOWLEDGE_STATUS_OPTIONS, KNOWLEDGE_TYPE_OPTIONS } from "@/lib/knowledge";
import { isSuccessStatus } from "@/lib/status_code";
import { FilePlus, Layers, Pencil, Search, Trash2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { showErrorToast } from "@/lib/toast";

const statusOptions: AppSelectOption[] = [
  { value: "", label: "All statuses" },
  ...KNOWLEDGE_STATUS_OPTIONS,
];

const typeOptions: AppSelectOption[] = [{ value: "", label: "All types" }, ...KNOWLEDGE_TYPE_OPTIONS];

export default function KnowledgeItemsPageOS({
  items,
  divisions,
  page,
  totalPages,
  initialKeyword,
  initialType,
  initialStatus,
  initialDivision,
  loadError,
}: {
  items: KnowledgeItemListItem[];
  divisions: KnowledgeDivisionData[];
  page: number;
  totalPages: number;
  initialKeyword: string;
  initialType: string;
  initialStatus: string;
  initialDivision: string;
  loadError: string | null;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [isDivisionsOpen, setIsDivisionsOpen] = useState(false);
  const [deleting, setDeleting] = useState<KnowledgeItemListItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Adjust state during render when the server hands back a new keyword, rather than syncing in an effect.
  const [seenKeyword, setSeenKeyword] = useState(initialKeyword);
  const [keyword, setKeyword] = useState(initialKeyword);
  if (initialKeyword !== seenKeyword) {
    setSeenKeyword(initialKeyword);
    setKeyword(initialKeyword);
  }

  function pushParams(next: Record<string, string>, resetPage = true) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(next)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    if (resetPage) params.set("page", "1");
    startTransition(() => router.push(`?${params.toString()}`));
  }

  useEffect(() => {
    const handler = setTimeout(() => {
      if (keyword.trim() === initialKeyword) return;
      pushParams({ keyword: keyword.trim() });
    }, 400);
    return () => clearTimeout(handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyword]);

  const divisionOptions: AppSelectOption[] = [
    { value: "", label: "All divisions" },
    ...divisions.map((division) => ({ value: String(division.id), label: division.name })),
  ];

  async function confirmDelete() {
    if (!deleting) return;
    setIsDeleting(true);
    const result = await deleteKnowledgeItem(deleting.id);
    setIsDeleting(false);
    setDeleting(null);
    if (!isSuccessStatus(result.status)) {
      return showErrorToast(result.message ?? "Failed to delete the item.");
    }
    router.refresh();
  }

  return (
    <div className="px-4 py-6 flex flex-col gap-5 sm:px-8">
      <PageHeaderOS
        title="Knowledge Center"
        description="Manage the ready-to-use prompts and SKILL.md files published in the Ailene Knowledge Center."
        action={{
          label: "New item",
          icon: FilePlus,
          onClick: () => router.push("/knowledge-center/create"),
        }}
      >
        <AppButton variant="outline" size="sm" onClick={() => setIsDivisionsOpen(true)}>
          <Layers size={13} />
          Divisions
        </AppButton>
      </PageHeaderOS>

      <div className="flex flex-wrap items-center gap-3">
        <AppInput
          inputId="knowledge-search"
          icon={<Search size={14} />}
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Search by title..."
          className="max-w-full sm:max-w-sm"
        />
        <div className="w-full max-w-40">
          <AppSelect
            selectId="knowledge-type-filter"
            placeholder="Filter by type"
            value={initialType}
            options={typeOptions}
            onChange={(value) => pushParams({ type: (value as string) ?? "" })}
          />
        </div>
        <div className="w-full max-w-48">
          <AppSelect
            selectId="knowledge-status-filter"
            placeholder="Filter by status"
            value={initialStatus}
            options={statusOptions}
            onChange={(value) => pushParams({ status: (value as string) ?? "" })}
          />
        </div>
        <div className="w-full max-w-52">
          <AppSelect
            selectId="knowledge-division-filter"
            placeholder="Filter by division"
            value={initialDivision}
            options={divisionOptions}
            onChange={(value) => pushParams({ division: value ? String(value) : "" })}
          />
        </div>
      </div>

      <div
        className={`overflow-hidden rounded-xl border border-line bg-card-bg ${isPending ? "opacity-60" : ""}`}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-240 text-sm">
            <thead>
              <tr className="border-b border-line-soft text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                <th className="px-5 py-3">Item</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Division</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Published</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-line-soft last:border-0 hover:bg-gray-50 dark:hover:bg-zinc-800/50"
                >
                  <td className="px-5 py-3.5">
                    <div className="min-w-0 max-w-120">
                      <p className="line-clamp-1 font-semibold text-gray-900 dark:text-zinc-100">
                        {item.title}
                      </p>
                      <p className="line-clamp-1 text-xs text-gray-500 dark:text-zinc-400">
                        {item.summary}
                      </p>
                      <p className="truncate text-xs text-gray-400">/{item.slug}</p>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <KnowledgeTypeLabel type={item.type} />
                  </td>
                  <td className="px-5 py-3.5 text-gray-600 dark:text-zinc-300">{item.division.name}</td>
                  <td className="px-5 py-3.5">
                    <ArticleStatusLabel status={item.status} />
                  </td>
                  <td className="px-5 py-3.5 text-gray-500 dark:text-zinc-400">
                    {item.published_at ? formatArticleDate(item.published_at, { withTime: true }) : "—"}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <AppButton
                        variant="secondary"
                        size="iconSm"
                        title="Edit item"
                        href={`/knowledge-center/${item.id}`}
                      >
                        <Pencil size={13} />
                      </AppButton>
                      <AppButton
                        variant="secondary"
                        size="iconSm"
                        title="Delete item"
                        onClick={() => setDeleting(item)}
                      >
                        <Trash2 size={13} />
                      </AppButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length === 0 && (
            <p
              className={`text-sm text-center py-10 ${loadError ? "text-merah" : "text-gray-400 dark:text-zinc-500"}`}
            >
              {loadError ??
                (initialKeyword ? `No items found for "${initialKeyword}"` : "No prompts or skills yet.")}
            </p>
          )}
        </div>
      </div>

      <AppPaginationOS
        currentPage={page}
        totalPages={totalPages}
        onPageChange={(next) => pushParams({ page: String(next) }, false)}
      />

      <KnowledgeDivisionFormOS
        divisions={divisions}
        isOpen={isDivisionsOpen}
        onClose={() => setIsDivisionsOpen(false)}
      />

      <AlertConfirmationOS
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title="Delete item?"
        message={`"${deleting?.title ?? ""}" will be permanently deleted. To just hide it from the website, edit it and set the status to Unpublished.`}
        confirmLabel="Delete"
        destructive
        isPending={isDeleting}
      />
    </div>
  );
}
