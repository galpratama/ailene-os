"use client";

import AppButton from "@/components/buttons/AppButton";
import AppInput from "@/components/fields/AppInput";
import AppTextArea from "@/components/fields/AppTextArea";
import AppSelect from "@/components/fields/AppSelect";
import {
  moveItem,
  newCurriculumTopic,
  type CurriculumModule,
} from "@/lib/quotation-engine";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";

export default function CurriculumModuleFieldsOS({
  value,
  onChange,
  prefix,
  disabled = false,
}: {
  value: CurriculumModule;
  onChange: (value: CurriculumModule) => void;
  prefix: string;
  disabled?: boolean;
}) {
  function set<K extends keyof CurriculumModule>(
    key: K,
    next: CurriculumModule[K],
  ) {
    onChange({ ...value, [key]: next });
  }
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_2fr]">
        <AppInput
          inputId={`${prefix}-code`}
          label="Kode modul"
          required
          maxLength={50}
          value={value.code}
          disabled={disabled}
          onChange={(event) => set("code", event.target.value)}
        />
        <AppInput
          inputId={`${prefix}-name`}
          label="Nama modul"
          required
          maxLength={200}
          value={value.name}
          disabled={disabled}
          onChange={(event) => set("name", event.target.value)}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <AppInput
          inputId={`${prefix}-minutes`}
          type="number"
          label="Durasi default (menit)"
          min={1}
          max={1440}
          required
          value={value.minutes || ""}
          disabled={disabled}
          onChange={(event) => set("minutes", Number(event.target.value))}
        />
        <AppSelect
          selectId={`${prefix}-track`}
          label="Track"
          placeholder="Track"
          value={value.track}
          disabled={disabled}
          onChange={(next) => set("track", next as CurriculumModule["track"])}
          options={[
            { value: "general", label: "General staff" },
            { value: "developer", label: "Developer" },
          ]}
        />
        <AppSelect
          selectId={`${prefix}-level`}
          label="Level"
          placeholder="Level"
          value={value.level}
          disabled={disabled}
          onChange={(next) => set("level", next as CurriculumModule["level"])}
          options={[
            { value: "beginner", label: "Beginner" },
            { value: "intermediate", label: "Intermediate" },
            { value: "advanced", label: "Advanced" },
          ]}
        />
      </div>
      <AppInput
        inputId={`${prefix}-tools`}
        label="Tools / varian"
        placeholder="Contoh: ChatGPT, Claude, Copilot, tools-agnostic"
        maxLength={1000}
        value={value.tools}
        disabled={disabled}
        onChange={(event) => set("tools", event.target.value)}
      />
      <AppInput
        inputId={`${prefix}-prerequisites`}
        label="Prasyarat"
        maxLength={2000}
        value={value.prerequisites}
        disabled={disabled}
        onChange={(event) => set("prerequisites", event.target.value)}
      />
      <AppTextArea
        textAreaId={`${prefix}-outcomes`}
        label="Expected output"
        required
        rows={3}
        maxLength={4000}
        value={value.outcomes}
        disabled={disabled}
        onChange={(event) => set("outcomes", event.target.value)}
      />
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-xs font-semibold text-gray-500">
          Topik · {value.topics.reduce((sum, topic) => sum + topic.minutes, 0)}{" "}
          menit
        </h4>
        {!disabled && (
          <AppButton
            type="button"
            variant="secondary"
            size="sm"
            onClick={() =>
              set("topics", [...value.topics, newCurriculumTopic()])
            }
          >
            <Plus size={14} />
            Topik
          </AppButton>
        )}
      </div>
      {value.topics.map((topic, index) => (
        <div
          key={index}
          className="flex flex-col gap-3 rounded-lg border border-line-soft p-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">Topik {index + 1}</span>
            {!disabled && (
              <div className="flex gap-1">
                <AppButton
                  type="button"
                  variant="secondary"
                  size="iconSm"
                  title="Naikkan topik"
                  disabled={index === 0}
                  onClick={() =>
                    set("topics", moveItem(value.topics, index, -1))
                  }
                >
                  <ArrowUp size={13} />
                </AppButton>
                <AppButton
                  type="button"
                  variant="secondary"
                  size="iconSm"
                  title="Turunkan topik"
                  disabled={index === value.topics.length - 1}
                  onClick={() =>
                    set("topics", moveItem(value.topics, index, 1))
                  }
                >
                  <ArrowDown size={13} />
                </AppButton>
                <AppButton
                  type="button"
                  variant="dangerGhost"
                  size="iconSm"
                  title="Hapus topik"
                  onClick={() =>
                    set(
                      "topics",
                      value.topics.filter((_, ti) => ti !== index),
                    )
                  }
                >
                  <Trash2 size={13} />
                </AppButton>
              </div>
            )}
          </div>
          <AppInput
            inputId={`${prefix}-topic-${index}`}
            label="Nama topik"
            required
            maxLength={300}
            disabled={disabled}
            value={topic.name}
            onChange={(event) =>
              set(
                "topics",
                value.topics.map((t, ti) =>
                  ti === index ? { ...t, name: event.target.value } : t,
                ),
              )
            }
          />
          <div className="grid grid-cols-2 gap-3">
            <AppInput
              inputId={`${prefix}-topic-minutes-${index}`}
              label="Menit"
              type="number"
              min={1}
              max={480}
              required
              disabled={disabled}
              value={topic.minutes || ""}
              onChange={(event) =>
                set(
                  "topics",
                  value.topics.map((t, ti) =>
                    ti === index
                      ? { ...t, minutes: Number(event.target.value) }
                      : t,
                  ),
                )
              }
            />
            <AppSelect
              selectId={`${prefix}-priority-${index}`}
              label="Prioritas"
              placeholder="Prioritas"
              disabled={disabled}
              value={topic.priority}
              onChange={(next) =>
                set(
                  "topics",
                  value.topics.map((t, ti) =>
                    ti === index
                      ? { ...t, priority: next as "core" | "optional" }
                      : t,
                  ),
                )
              }
              options={[
                { value: "core", label: "Core" },
                { value: "optional", label: "Optional" },
              ]}
            />
          </div>
          <AppInput
            inputId={`${prefix}-tags-${index}`}
            label="Tags (role, departemen, pain point)"
            maxLength={1000}
            disabled={disabled}
            value={topic.tags}
            onChange={(event) =>
              set(
                "topics",
                value.topics.map((t, ti) =>
                  ti === index ? { ...t, tags: event.target.value } : t,
                ),
              )
            }
          />
          <label className="flex items-center gap-2 text-xs text-gray-500">
            <input
              type="checkbox"
              checked={topic.tool_specific}
              disabled={disabled}
              onChange={(event) =>
                set(
                  "topics",
                  value.topics.map((t, ti) =>
                    ti === index
                      ? { ...t, tool_specific: event.target.checked }
                      : t,
                  ),
                )
              }
            />
            Khusus tool tertentu
          </label>
        </div>
      ))}
    </div>
  );
}
