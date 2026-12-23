"use client";

import AppButton from "@/components/buttons/AppButton";
import AppInput from "@/components/fields/AppInput";
import AppSearchableSelect from "@/components/fields/AppSearchableSelect";
import AppSelect, { AppSelectOption } from "@/components/fields/AppSelect";
import AppTextArea from "@/components/fields/AppTextArea";
import KnowledgeTypeLabel from "@/components/labels/KnowledgeTypeLabel";
import PageHeaderOS from "@/components/navigations/PageHeaderOS";
import type {
  CreateKnowledgeItemPayload,
  KnowledgeArticleRef,
  KnowledgeDivisionData,
  KnowledgeItemData,
  KnowledgeItemStatus,
  KnowledgeItemType,
} from "@/apis/knowledge";
import { createKnowledgeItem, searchArticles, updateKnowledgeItem } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import { buildKnowledgeUpdatePayload, KNOWLEDGE_STATUS_OPTIONS, KNOWLEDGE_TYPE_OPTIONS } from "@/lib/knowledge";
import { showErrorToast } from "@/lib/toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Plus, Send, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

const MAX_VARIABLES = 30;
const MAX_ARTICLES = 10;

type VariableRow = { key: number; name: string; description: string };

function segmentClass(active: boolean) {
  return `h-7 px-3 rounded-md text-xs font-semibold transition-colors ${
    active
      ? "bg-lime-bright text-forest-deep"
      : "text-gray-500 hover:text-gray-700 dark:text-zinc-400 dark:hover:text-zinc-200"
  }`;
}

export default function KnowledgeItemEditorPageOS({
  item,
  divisions,
}: {
  item: KnowledgeItemData | null;
  divisions: KnowledgeDivisionData[];
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isEdit = item !== null;

  const [type, setType] = useState<KnowledgeItemType>(item?.type ?? "prompt");
  const [title, setTitle] = useState(item?.title ?? "");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState(item?.summary ?? "");
  const [metaDescription, setMetaDescription] = useState(item?.meta_description ?? "");
  const [content, setContent] = useState(item?.content ?? "");
  const [exampleOutput, setExampleOutput] = useState(item?.example_output ?? "");
  const [installGuide, setInstallGuide] = useState(item?.install_guide ?? "");
  const [usageExample, setUsageExample] = useState(item?.usage_example ?? "");
  const [divisionId, setDivisionId] = useState<number | "">(item?.division.id ?? "");
  const [status, setStatus] = useState<KnowledgeItemStatus>(item?.status ?? "draft");
  const [articles, setArticles] = useState<KnowledgeArticleRef[]>(item?.related_articles ?? []);

  const [variables, setVariables] = useState<VariableRow[]>(() =>
    (item?.variables ?? []).map((v, index) => ({ key: index, ...v })),
  );
  // Row keys for variables added in this session continue after the loaded ones.
  const nextKey = useRef(item?.variables.length ?? 0);

  const divisionOptions: AppSelectOption[] = divisions.map((division) => ({
    value: division.id,
    label: division.status === "active" ? division.name : `${division.name} (inactive)`,
  }));

  function updateVariable(key: number, field: "name" | "description", value: string) {
    setVariables((rows) => rows.map((row) => (row.key === key ? { ...row, [field]: value } : row)));
  }

  async function loadArticleOptions(keyword: string, page: number) {
    const result = requireApiData(await searchArticles(keyword, page));
    return {
      options: result.list.map((article) => ({
        value: article.id,
        label: article.status === "published" ? article.title : `${article.title} (${article.status})`,
        slug: article.slug_url,
      })),
      hasMore: result.metapaging.current_page < result.metapaging.total_page,
    };
  }

  function validate(): string | null {
    if (!title.trim()) return "Title is required.";
    if (!summary.trim()) return "Summary is required.";
    if (!content.trim()) return type === "prompt" ? "Prompt text is required." : "SKILL.md content is required.";
    if (divisionId === "") return "Division is required.";
    if (type === "prompt") {
      const names = variables.map((v) => v.name.trim().toLowerCase());
      if (names.some((name) => !name)) return "Every variable needs a name.";
      if (new Set(names).size !== names.length) return "Variable names must be unique.";
    }
    return null;
  }

  const saveMutation = useMutation({
    mutationFn: async (nextStatus: KnowledgeItemStatus) => {
      const problem = validate();
      if (problem) throw new Error(problem);

      const values: Omit<CreateKnowledgeItemPayload, "type" | "slug"> = {
        title: title.trim(),
        summary: summary.trim(),
        meta_description: metaDescription.trim(),
        content,
        division_id: divisionId as number,
        status: nextStatus,
        article_ids: articles.map((article) => article.id),
        ...(type === "prompt"
          ? {
              variables: variables.map((v) => ({ name: v.name.trim(), description: v.description.trim() })),
              example_output: exampleOutput.trim(),
            }
          : { install_guide: installGuide.trim(), usage_example: usageExample.trim() }),
      };

      return requireApiData(
        item
          ? await updateKnowledgeItem(buildKnowledgeUpdatePayload(item, values))
          : await createKnowledgeItem({ ...values, type, slug: slug.trim() || null }),
      );
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["knowledge-items"] });
      router.push("/knowledge-center");
      router.refresh();
    },
    onError: (error) => showErrorToast(error),
  });
  const submitting = saveMutation.isPending ? saveMutation.variables : null;
  function save(nextStatus: KnowledgeItemStatus) {
    saveMutation.mutate(nextStatus);
  }

  return (
    <div className="px-4 py-6 flex flex-col gap-5 sm:px-8">
      <PageHeaderOS
        title={isEdit ? "Edit knowledge item" : "New knowledge item"}
        description="Write a ready-to-use prompt or SKILL.md file for the Ailene Knowledge Center."
      >
        <AppButton variant="secondary" size="sm" href="/knowledge-center">
          <ArrowLeft size={13} />
          Back
        </AppButton>
        {isEdit ? (
          <AppButton variant="primary" size="sm" disabled={submitting !== null} onClick={() => save(status)}>
            {submitting ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
            Save changes
          </AppButton>
        ) : (
          <>
            <AppButton variant="outline" size="sm" disabled={submitting !== null} onClick={() => save("draft")}>
              {submitting === "draft" && <Loader2 size={13} className="animate-spin" />}
              Save as draft
            </AppButton>
            <AppButton variant="primary" size="sm" disabled={submitting !== null} onClick={() => save("published")}>
              {submitting === "published" ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
              Publish
            </AppButton>
          </>
        )}
      </PageHeaderOS>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <main className="flex min-w-0 flex-2 flex-col gap-5">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-card-bg p-4">
            <div>
              <p className="text-sm font-semibold text-gray-800 dark:text-zinc-200">Type</p>
              <p className="text-xs text-gray-500">
                {isEdit ? "The type cannot be changed after the item is created." : "A prompt to copy, or a SKILL.md file to install."}
              </p>
            </div>
            {isEdit ? (
              <KnowledgeTypeLabel type={type} />
            ) : (
              <div className="flex rounded-lg border border-line bg-white p-0.5 dark:bg-zinc-900">
                {KNOWLEDGE_TYPE_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    disabled={submitting !== null}
                    onClick={() => setType(option.value)}
                    className={segmentClass(type === option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <AppInput
            inputId="knowledge-title"
            label="Title"
            required
            characterLength={255}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={type === "prompt" ? "e.g. Prompt menyaring CV kandidat" : "e.g. Skill laporan mingguan"}
            className="text-base font-semibold"
          />
          <AppTextArea
            textAreaId="knowledge-summary"
            label="What it is for"
            required
            rows={3}
            characterLength={2000}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Explain in one or two sentences what this helps the reader do."
          />
          <AppTextArea
            textAreaId="knowledge-content"
            label={type === "prompt" ? "Prompt text" : "SKILL.md content"}
            required
            rows={16}
            characterLength={100000}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              type === "prompt"
                ? "Write the prompt. Mark the parts to replace like {{posisi}}."
                : "---\nname: laporan-mingguan\ndescription: ...\n---\n\n# Instructions"
            }
          />

          {type === "prompt" ? (
            <>
              <div className="flex flex-col gap-3 rounded-xl border border-line bg-card-bg p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-gray-800 dark:text-zinc-200">Variables to replace</p>
                    <p className="text-xs text-gray-500">The placeholders a reader fills in before using the prompt.</p>
                  </div>
                  <AppButton
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={variables.length >= MAX_VARIABLES}
                    onClick={() => setVariables((rows) => [...rows, { key: nextKey.current++, name: "", description: "" }])}
                  >
                    <Plus size={13} />
                    Add variable
                  </AppButton>
                </div>
                {variables.length === 0 ? (
                  <p className="text-xs text-gray-400 dark:text-zinc-500">No variables.</p>
                ) : (
                  variables.map((row, index) => (
                    <div key={row.key} className="flex items-start gap-2">
                      <div className="w-2/5">
                        <AppInput
                          inputId={`knowledge-variable-name-${row.key}`}
                          characterLength={100}
                          value={row.name}
                          onChange={(e) => updateVariable(row.key, "name", e.target.value)}
                          placeholder="posisi"
                          aria-label={`Variable ${index + 1} name`}
                        />
                      </div>
                      <div className="flex-1">
                        <AppInput
                          inputId={`knowledge-variable-description-${row.key}`}
                          characterLength={500}
                          value={row.description}
                          onChange={(e) => updateVariable(row.key, "description", e.target.value)}
                          placeholder="What to fill in"
                          aria-label={`Variable ${index + 1} description`}
                        />
                      </div>
                      <AppButton
                        type="button"
                        variant="secondary"
                        size="icon"
                        title="Remove variable"
                        onClick={() => setVariables((rows) => rows.filter((r) => r.key !== row.key))}
                      >
                        <X size={14} />
                      </AppButton>
                    </div>
                  ))
                )}
              </div>
              <AppTextArea
                textAreaId="knowledge-example-output"
                label="Example output"
                rows={8}
                characterLength={20000}
                value={exampleOutput}
                onChange={(e) => setExampleOutput(e.target.value)}
                placeholder="Paste a real result from testing this prompt."
              />
            </>
          ) : (
            <>
              <AppTextArea
                textAreaId="knowledge-install-guide"
                label="How to install"
                rows={6}
                characterLength={20000}
                value={installGuide}
                onChange={(e) => setInstallGuide(e.target.value)}
                placeholder="e.g. Download the file and save it as ~/.claude/skills/<name>/SKILL.md"
              />
              <AppTextArea
                textAreaId="knowledge-usage-example"
                label="Usage example"
                rows={6}
                characterLength={20000}
                value={usageExample}
                onChange={(e) => setUsageExample(e.target.value)}
                placeholder="Show what to ask once the skill is installed, and what comes back."
              />
            </>
          )}
        </main>

        <aside className="flex flex-1 flex-col gap-4 rounded-xl border border-line bg-card-bg p-4 lg:sticky lg:top-4">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">Metadata settings</h3>
          {isEdit && (
            <AppSelect
              selectId="knowledge-status"
              label="Status"
              required
              placeholder="Select status"
              value={status}
              onChange={(v) => setStatus(v as KnowledgeItemStatus)}
              options={KNOWLEDGE_STATUS_OPTIONS}
            />
          )}
          <AppSelect
            selectId="knowledge-division"
            label="Division"
            required
            placeholder="Choose a division"
            value={divisionId}
            onChange={(v) => setDivisionId(v === null || v === "" ? "" : Number(v))}
            options={divisionOptions}
          />
          {item ? (
            <AppInput inputId="knowledge-slug" label="URL slug" value={item.slug} readOnly />
          ) : (
            <div className="flex flex-col gap-1">
              <AppInput
                inputId="knowledge-slug"
                label="URL slug"
                characterLength={255}
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="Generated from the title if empty"
              />
              <p className="pl-1 text-xs text-gray-400">The slug cannot be changed after the item is created.</p>
            </div>
          )}
          <AppTextArea
            textAreaId="knowledge-meta-description"
            label="Meta description"
            rows={3}
            characterLength={300}
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
            placeholder="Shown in Google results. Falls back to the summary when empty."
          />
          <div className="flex flex-col gap-2">
            <AppSearchableSelect
              selectId="knowledge-articles"
              label="Related articles"
              placeholder="Search articles to link..."
              value={null}
              disabled={articles.length >= MAX_ARTICLES}
              onChange={(option) => {
                if (!option || articles.some((article) => article.id === option.value)) return;
                const picked = option as typeof option & { slug: string };
                setArticles((list) => [...list, { id: Number(picked.value), title: picked.label, slug_url: picked.slug }]);
              }}
              loadOptions={loadArticleOptions}
            />
            {articles.map((article) => (
              <div key={article.id} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2">
                <p className="min-w-0 flex-1 truncate text-xs text-gray-700 dark:text-zinc-300">{article.title}</p>
                <AppButton
                  type="button"
                  variant="secondary"
                  size="iconSm"
                  title="Unlink article"
                  onClick={() => setArticles((list) => list.filter((a) => a.id !== article.id))}
                >
                  <X size={12} />
                </AppButton>
              </div>
            ))}
            <p className="pl-1 text-xs text-gray-400">Up to {MAX_ARTICLES} articles on the same topic, linked both ways.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
