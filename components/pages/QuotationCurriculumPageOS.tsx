"use client";

import AppButton from "@/components/buttons/AppButton";
import AppInput from "@/components/fields/AppInput";
import AppTextArea from "@/components/fields/AppTextArea";
import CurriculumModuleFieldsOS from "@/components/forms/CurriculumModuleFieldsOS";
import {
  listQuotationCurriculum,
  saveQuotationCurriculum,
} from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import {
  moveItem,
  newCurriculumModule,
  type CurriculumContent,
  type CurriculumPackage,
} from "@/lib/quotation-engine";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Plus, Trash2, Save } from "lucide-react";
import { useState, type FormEvent } from "react";

export default function QuotationCurriculumPageOS({
  sessionToken,
}: {
  sessionToken: string;
}) {
  const client = useQueryClient();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<CurriculumPackage | null>(null);
  const [name, setName] = useState("");
  const [content, setContent] = useState<CurriculumContent>({
    composition_rules: "",
    modules: [newCurriculumModule()],
  });
  const [dirty, setDirty] = useState(false);
  const query = useInfiniteQuery({
    queryKey: ["quotation-curriculum", search],
    enabled: !!sessionToken,
    initialPageParam: 1,
    queryFn: async ({ pageParam }) =>
      requireApiData(
        await listQuotationCurriculum({
          keyword: search,
          page: pageParam,
          page_size: 20,
        }),
      ),
    getNextPageParam: (last) =>
      last.metapaging.current_page < last.metapaging.total_page
        ? last.metapaging.current_page + 1
        : undefined,
  });
  const save = useMutation({
    mutationFn: async () =>
      requireApiData(
        await saveQuotationCurriculum({
          id: selected?.id,
          expected_revision: selected?.revision,
          name: name.trim(),
          content,
        }),
      ),
    onSuccess: async (value) => {
      setSelected(value);
      setDirty(false);
      await client.invalidateQueries({ queryKey: ["quotation-curriculum"] });
      showSuccessToast(
        "Kurikulum tersimpan. Snapshot quotation sebelumnya tetap tersimpan.",
      );
    },
    onError: (error) => showErrorToast(error.message),
  });
  function choose(value: CurriculumPackage | null) {
    if (
      dirty &&
      !window.confirm(
        "Perubahan kurikulum belum disimpan. Tinggalkan perubahan?",
      )
    )
      return;
    setSelected(value);
    setName(value?.name ?? "");
    setContent(
      value
        ? structuredClone(value.content)
        : { composition_rules: "", modules: [newCurriculumModule()] },
    );
    setDirty(false);
  }
  function update(next: CurriculumContent) {
    setContent(next);
    setDirty(true);
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    if (
      !content.modules.length ||
      content.modules.some((module) => !module.topics.length)
    )
      return showErrorToast(
        "Setiap paket perlu modul dan setiap modul perlu topik.",
      );
    save.mutate();
  }
  return (
    <div className="flex flex-col gap-5 px-4 py-6 sm:px-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Katalog kurikulum</h2>
          <p className="mt-1 text-sm text-gray-500">
            Paket → modul → topik. Materi yang dipilih ke quotation disimpan
            sebagai snapshot.
          </p>
        </div>
        <AppButton href="/quotations" variant="secondary" size="sm">
          Kembali ke quotations
        </AppButton>
      </div>
      <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="flex flex-col gap-3">
          <AppInput
            inputId="curriculum-search"
            type="search"
            aria-label="Cari paket"
            placeholder="Cari paket..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <AppButton
            type="button"
            variant="outline"
            size="sm"
            disabled={save.isPending}
            onClick={() => choose(null)}
          >
            <Plus size={14} />
            Paket baru
          </AppButton>
          {query.isLoading && (
            <p className="text-sm text-gray-500">Memuat katalog...</p>
          )}
          {query.isError && (
            <p role="alert" className="text-sm text-merah">
              {query.error.message}
            </p>
          )}
          {query.data?.pages
            .flatMap((page) => page.list)
            .map((item) => (
              <AppButton
                key={item.id}
                type="button"
                variant="row"
                size="row"
                disabled={save.isPending}
                onClick={() => choose(item)}
                className={`flex-col items-start rounded-xl border border-line ${selected?.id === item.id ? "bg-claude/10" : "bg-card-bg"}`}
              >
                <span className="text-sm font-semibold">{item.name}</span>
                <span className="text-xs text-gray-500">
                  Revisi {item.revision} · {item.content.modules.length} modul
                </span>
              </AppButton>
            ))}
          {query.hasNextPage && (
            <AppButton
              type="button"
              variant="secondary"
              size="sm"
              disabled={query.isFetchingNextPage}
              onClick={() => void query.fetchNextPage()}
            >
              Muat paket lainnya
            </AppButton>
          )}
        </aside>
        <form
          onSubmit={submit}
          className="flex min-w-0 flex-col gap-4 rounded-xl border border-line bg-card-bg p-4 sm:p-5"
        >
          <AppInput
            inputId="curriculum-name"
            label="Nama paket"
            required
            maxLength={200}
            placeholder="Foundation, Acceleration, Transformation Plan, Custom..."
            disabled={save.isPending}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setDirty(true);
            }}
          />
          <AppTextArea
            textAreaId="curriculum-rules"
            label="Aturan komposisi paket"
            maxLength={4000}
            rows={3}
            disabled={save.isPending}
            value={content.composition_rules}
            onChange={(event) =>
              update({ ...content, composition_rules: event.target.value })
            }
          />
          {content.modules.map((module, index) => (
            <section
              key={index}
              className="flex flex-col gap-3 rounded-xl border border-line p-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Modul {index + 1}</h3>
                <div className="flex gap-1">
                  <AppButton
                    type="button"
                    variant="secondary"
                    size="iconSm"
                    title="Naikkan modul"
                    disabled={save.isPending || index === 0}
                    onClick={() =>
                      update({
                        ...content,
                        modules: moveItem(content.modules, index, -1),
                      })
                    }
                  >
                    <ArrowUp size={14} />
                  </AppButton>
                  <AppButton
                    type="button"
                    variant="secondary"
                    size="iconSm"
                    title="Turunkan modul"
                    disabled={
                      save.isPending || index === content.modules.length - 1
                    }
                    onClick={() =>
                      update({
                        ...content,
                        modules: moveItem(content.modules, index, 1),
                      })
                    }
                  >
                    <ArrowDown size={14} />
                  </AppButton>
                  <AppButton
                    type="button"
                    variant="dangerGhost"
                    size="iconSm"
                    title="Hapus modul"
                    disabled={save.isPending}
                    onClick={() =>
                      update({
                        ...content,
                        modules: content.modules.filter(
                          (_, mi) => mi !== index,
                        ),
                      })
                    }
                  >
                    <Trash2 size={14} />
                  </AppButton>
                </div>
              </div>
              <CurriculumModuleFieldsOS
                value={module}
                prefix={`catalog-module-${index}`}
                disabled={save.isPending}
                onChange={(next) =>
                  update({
                    ...content,
                    modules: content.modules.map((m, mi) =>
                      mi === index ? next : m,
                    ),
                  })
                }
              />
            </section>
          ))}
          <div className="flex flex-wrap justify-between gap-3">
            <AppButton
              type="button"
              variant="outline"
              size="sm"
              disabled={save.isPending}
              onClick={() =>
                update({
                  ...content,
                  modules: [...content.modules, newCurriculumModule()],
                })
              }
            >
              <Plus size={14} />
              Tambah modul
            </AppButton>
            <AppButton
              type="submit"
              size="sm"
              disabled={save.isPending || !dirty}
            >
              <Save size={14} />
              {save.isPending ? "Menyimpan..." : "Simpan kurikulum"}
            </AppButton>
          </div>
        </form>
      </div>
    </div>
  );
}
