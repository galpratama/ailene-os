"use client";

import AppButton from "@/components/buttons/AppButton";
import AppInput from "@/components/fields/AppInput";
import AppSelect from "@/components/fields/AppSelect";
import AppTextArea from "@/components/fields/AppTextArea";
import CurriculumModuleFieldsOS from "@/components/forms/CurriculumModuleFieldsOS";
import { listQuotationCurriculum } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import {
  fitSessionTopics,
  moveItem,
  newQuoteSession,
  sessionTopicMinutes,
  type ManualQuotationContent,
  type QuoteSession,
  type CurriculumModule,
} from "@/lib/quotation-engine";
import { useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

export default function QuotationSessionsEditorOS({
  value,
  onChange,
  sessionToken,
  disabled,
  errors,
}: {
  value: ManualQuotationContent;
  onChange: (value: ManualQuotationContent) => void;
  sessionToken: string;
  disabled: boolean;
  errors: Record<string, string>;
}) {
  const [search, setSearch] = useState("");
  const [packageId, setPackageId] = useState<number | null>(value.package_id);
  const [targetSession, setTargetSession] = useState(0);
  const [dropped, setDropped] = useState<Record<number, string[]>>({});
  const catalog = useQuery({
    queryKey: ["quotation-curriculum", "picker", search],
    enabled: !!sessionToken && !disabled,
    queryFn: async () =>
      requireApiData(
        await listQuotationCurriculum({ keyword: search, page_size: 30 }),
      ).list,
  });
  const selected = catalog.data?.find((p) => p.id === packageId);
  function sessions(next: QuoteSession[]) {
    onChange({ ...value, sessions: next });
  }
  function update(index: number, next: QuoteSession) {
    sessions(
      value.sessions.map((session, si) => (si === index ? next : session)),
    );
  }
  function addModules(modules: CurriculumModule[]) {
    const target = value.sessions[targetSession];
    if (!target || !selected) return;
    onChange({
      ...value,
      package_id: selected.id,
      package_revision: selected.revision,
      package_name: selected.name,
      sessions: value.sessions.map((session, index) =>
        index === targetSession
          ? {
              ...session,
              modules: [
                ...session.modules,
                ...structuredClone(modules).map((module) => ({
                  ...module,
                  rationale: "",
                })),
              ],
            }
          : session,
      ),
    });
  }
  return (
    <div className="flex min-w-0 flex-col gap-4">
      {!disabled && (
        <section className="flex flex-col gap-3 rounded-xl border border-line p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">Pilih dari katalog</h3>
            <AppButton
              href="/quotations/curriculum"
              target="_blank"
              variant="textLink"
              size="sm"
            >
              Kelola katalog
            </AppButton>
          </div>
          <AppInput
            inputId="quote-catalog-search"
            type="search"
            label="Cari paket"
            placeholder="Nama paket..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <AppSelect
              selectId="quote-package"
              label="Paket"
              placeholder={catalog.isLoading ? "Memuat..." : "Pilih paket"}
              value={packageId}
              onChange={(next) => setPackageId(next as number | null)}
              options={(catalog.data ?? []).map((p) => ({
                value: p.id,
                label: `${p.name} · revisi ${p.revision}`,
              }))}
            />
            <AppSelect
              selectId="quote-target-session"
              label="Tambahkan ke"
              placeholder="Pilih sesi"
              value={targetSession}
              onChange={(next) => setTargetSession(Number(next))}
              options={value.sessions.map((session, index) => ({
                value: index,
                label: session.title,
              }))}
            />
          </div>
          {catalog.isError && (
            <p role="alert" className="text-xs text-merah">
              {catalog.error.message}
            </p>
          )}
          {selected ? (
            <>
              <p className="whitespace-pre-wrap text-xs text-gray-500">
                {selected.content.composition_rules}
              </p>
              {selected.content.modules.map((module, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between gap-3 border-t border-line-soft pt-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      {module.code} · {module.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {module.topics.length} topik · {module.minutes} menit ·{" "}
                      {module.level}
                    </p>
                  </div>
                  <AppButton
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => addModules([module])}
                  >
                    <Plus size={14} />
                    Pilih
                  </AppButton>
                </div>
              ))}
              <AppButton
                type="button"
                variant="outline"
                size="sm"
                className="self-start"
                onClick={() => addModules(selected.content.modules)}
              >
                Tambahkan seluruh paket
              </AppButton>
            </>
          ) : (
            !catalog.isLoading && (
              <p className="text-xs text-gray-500">
                Pilih paket untuk melihat modul. Jika katalog masih kosong, isi
                paket, modul, dan topik terlebih dahulu.
              </p>
            )
          )}
        </section>
      )}
      {value.sessions.map((session, si) => {
        const minutes = sessionTopicMinutes(session);
        const fitted = fitSessionTopics(session);
        const coreMissing = fitted.dropped.some(
          (topic) => topic.priority === "core",
        );
        return (
          <section
            key={si}
            className="flex min-w-0 flex-col gap-4 rounded-xl border border-line p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold">Sesi {si + 1}</h3>
              {!disabled && (
                <div className="flex gap-1">
                  <AppButton
                    type="button"
                    variant="secondary"
                    size="iconSm"
                    title="Naikkan sesi"
                    disabled={si === 0}
                    onClick={() => sessions(moveItem(value.sessions, si, -1))}
                  >
                    <ArrowUp size={14} />
                  </AppButton>
                  <AppButton
                    type="button"
                    variant="secondary"
                    size="iconSm"
                    title="Turunkan sesi"
                    disabled={si === value.sessions.length - 1}
                    onClick={() => sessions(moveItem(value.sessions, si, 1))}
                  >
                    <ArrowDown size={14} />
                  </AppButton>
                  <AppButton
                    type="button"
                    variant="dangerGhost"
                    size="iconSm"
                    title="Hapus sesi"
                    disabled={value.sessions.length === 1}
                    onClick={() => {
                      sessions(
                        value.sessions.filter((_, index) => index !== si),
                      );
                      setTargetSession(0);
                    }}
                  >
                    <Trash2 size={14} />
                  </AppButton>
                </div>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
              <AppInput
                inputId={`session-title-${si}`}
                label="Nama sesi"
                required
                maxLength={200}
                disabled={disabled}
                value={session.title}
                onChange={(event) =>
                  update(si, { ...session, title: event.target.value })
                }
              />
              <AppInput
                inputId={`session-minutes-${si}`}
                label="Durasi (menit)"
                type="number"
                min={15}
                max={1440}
                required
                disabled={disabled}
                value={session.minutes || ""}
                onChange={(event) =>
                  update(si, {
                    ...session,
                    minutes: Number(event.target.value),
                  })
                }
              />
            </div>
            <p className="text-xs tabular-nums text-gray-500">
              Topik terpilih {minutes} / {session.minutes} menit
            </p>
            {errors[`session-${si}`] && (
              <p role="alert" className="text-xs text-merah">
                {errors[`session-${si}`]}
              </p>
            )}
            {!disabled && minutes > session.minutes && (
              <div className="rounded-lg border border-line bg-gray-50 p-3 text-xs dark:bg-zinc-800">
                <p
                  className={
                    coreMissing
                      ? "text-merah"
                      : "text-gray-600 dark:text-zinc-300"
                  }
                >
                  {coreMissing
                    ? "Topik Core belum muat. Tambah durasi atau sesuaikan materi sebelum finalisasi."
                    : "Durasi melebihi alokasi. Topik Optional berikut dapat dilepas:"}
                </p>
                <ul className="mt-2 list-inside list-disc">
                  {fitted.dropped.map((topic, ti) => (
                    <li key={ti}>
                      {topic.name} · {topic.minutes} menit ({topic.priority})
                    </li>
                  ))}
                </ul>
                {!coreMissing && (
                  <AppButton
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => {
                      setDropped((previous) => ({
                        ...previous,
                        [si]: fitted.dropped.map((topic) => topic.name),
                      }));
                      update(si, fitted.session);
                    }}
                  >
                    Lepas Optional yang tidak muat
                  </AppButton>
                )}
              </div>
            )}
            {dropped[si]?.length > 0 && (
              <p role="status" className="text-xs text-gray-500">
                Dilepas dari sesi: {dropped[si].join(", ")}
              </p>
            )}
            {!session.modules.length && (
              <p className="text-sm text-gray-500">
                Belum ada materi. Pilih modul dari katalog di atas.
              </p>
            )}
            {session.modules.map((module, mi) => (
              <div
                key={mi}
                className="flex flex-col gap-3 border-t border-line-soft pt-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-semibold">
                      {module.code} · {module.name}
                    </h4>
                    <p className="text-xs text-gray-500">
                      {module.level} · {module.topics.length} topik
                    </p>
                  </div>
                  {!disabled && (
                    <div className="flex shrink-0 gap-1">
                      <AppButton
                        type="button"
                        variant="secondary"
                        size="iconSm"
                        title="Naikkan modul"
                        disabled={mi === 0}
                        onClick={() =>
                          update(si, {
                            ...session,
                            modules: moveItem(session.modules, mi, -1),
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
                        disabled={mi === session.modules.length - 1}
                        onClick={() =>
                          update(si, {
                            ...session,
                            modules: moveItem(session.modules, mi, 1),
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
                        onClick={() =>
                          update(si, {
                            ...session,
                            modules: session.modules.filter(
                              (_, index) => index !== mi,
                            ),
                          })
                        }
                      >
                        <Trash2 size={14} />
                      </AppButton>
                    </div>
                  )}
                </div>
                <AppTextArea
                  textAreaId={`rationale-${si}-${mi}`}
                  label="Kenapa penting untuk klien ini?"
                  placeholder="Tulis alasan berdasarkan MoM atau jawaban survei P0."
                  rows={2}
                  maxLength={4000}
                  value={module.rationale}
                  disabled={disabled}
                  onChange={(event) =>
                    update(si, {
                      ...session,
                      modules: session.modules.map((m, index) =>
                        index === mi
                          ? { ...m, rationale: event.target.value }
                          : m,
                      ),
                    })
                  }
                />
                <details>
                  <summary className="cursor-pointer text-xs text-gray-500">
                    {disabled
                      ? "Lihat topik dan output"
                      : "Edit modul, topik, level, tools & output"}
                  </summary>
                  <div className="mt-3">
                    <CurriculumModuleFieldsOS
                      value={module}
                      prefix={`quote-module-${si}-${mi}`}
                      disabled={disabled}
                      onChange={(next) =>
                        update(si, {
                          ...session,
                          modules: session.modules.map((m, index) =>
                            index === mi
                              ? { ...next, rationale: m.rationale }
                              : m,
                          ),
                        })
                      }
                    />
                  </div>
                </details>
              </div>
            ))}
          </section>
        );
      })}
      {!disabled && (
        <AppButton
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={() =>
            sessions([
              ...value.sessions,
              newQuoteSession(value.sessions.length),
            ])
          }
        >
          <Plus size={14} />
          Tambah sesi
        </AppButton>
      )}
    </div>
  );
}
