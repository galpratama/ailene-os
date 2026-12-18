"use client";

import AppButton from "@/components/buttons/AppButton";
import { preselectLeadForm, V2_FORM_ANCHOR } from "@/lib/biz-home-v2";
import type { ProgramInterest } from "@/lib/biz-programs-v2";
import { specialistDivisions } from "@/lib/biz-specialists";
import { ArrowRight, Check } from "lucide-react";
import { useEffect, useState, type KeyboardEvent } from "react";

// Divisions with their own form option keep it; the rest fall back to "divisi lain".
function divisionProgram(id: string): ProgramInterest {
  return id === "hr" || id === "marketing" || id === "finance"
    ? `specialist_${id}`
    : "specialist_lain";
}

export default function SpecialistDivisionExplorerBIZ() {
  const [activeId, setActiveId] = useState(specialistDivisions[0].id);

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.slice(1);
      if (!specialistDivisions.some((division) => division.id === hash)) return;
      setActiveId(hash);
      window.requestAnimationFrame(() => {
        document.getElementById("divisi")?.scrollIntoView();
        document
          .getElementById(`division-tab-${hash}`)
          ?.scrollIntoView({ block: "nearest", inline: "center" });
      });
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const selectDivision = (id: string) => {
    setActiveId(id);
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}#${id}`,
    );
  };

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number | undefined;
    if (event.key === "ArrowRight" || event.key === "ArrowDown")
      nextIndex = (index + 1) % specialistDivisions.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp")
      nextIndex =
        (index - 1 + specialistDivisions.length) % specialistDivisions.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = specialistDivisions.length - 1;
    if (nextIndex === undefined) return;

    event.preventDefault();
    const nextDivision = specialistDivisions[nextIndex];
    selectDivision(nextDivision.id);
    const nextTab = document.getElementById(`division-tab-${nextDivision.id}`);
    nextTab?.focus();
    nextTab?.scrollIntoView({ block: "nearest", inline: "center" });
  };

  return (
    <div className="min-w-0">
      <div
        role="tablist"
        aria-label="Jalur specialist per divisi"
        className="flex min-w-0 gap-1 overflow-x-auto border-b border-v2-rule pb-3 [scrollbar-width:thin]"
      >
        {specialistDivisions.map((division, index) => {
          const isActive = division.id === activeId;
          return (
            <button
              key={division.id}
              id={`division-tab-${division.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`division-panel-${division.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => selectDivision(division.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={`min-h-12 shrink-0 cursor-pointer rounded-lg px-4 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-5 ${
                isActive
                  ? "bg-v2-forest text-v2-on-forest focus-visible:outline-v2-lime"
                  : "text-v2-ink-2 hover:bg-v2-green-soft hover:text-v2-forest focus-visible:outline-v2-green"
              }`}
            >
              {division.short}
            </button>
          );
        })}
      </div>

      <div className="mt-6 min-w-0">
        {specialistDivisions.map((division, index) => (
          <section
            key={division.id}
            id={`division-panel-${division.id}`}
            role="tabpanel"
            aria-labelledby={`division-tab-${division.id}`}
            hidden={division.id !== activeId}
            tabIndex={0}
            className="min-w-0 overflow-hidden rounded-2xl border border-v2-rule bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-v2-green"
          >
            <header className="bg-v2-forest px-6 py-8 text-v2-on-forest sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <p className="font-bold text-v2-lime">{division.name}</p>
                <p className="text-v2-on-forest/65 tabular-nums">
                  {String(index + 1).padStart(2, "0")} /{" "}
                  {String(specialistDivisions.length).padStart(2, "0")}
                </p>
              </div>
              <p className="mt-7 text-xs font-semibold text-v2-on-forest/65">
                Hasil lab yang dibawa pulang
              </p>
              <h3 className="mt-3 max-w-230 text-[clamp(1.8rem,3.8vw,3rem)] leading-[1.12] font-extrabold tracking-[-0.035em] text-balance">
                {division.labOutput}
              </h3>
              <p className="mt-5 text-sm text-v2-on-forest/75">
                Untuk {division.audience}
              </p>
            </header>

            <div className="grid min-w-0 min-[1000px]:grid-cols-[4fr_6fr]">
              <div className="border-b border-v2-rule px-6 py-7 sm:p-10 min-[1000px]:border-r min-[1000px]:border-b-0">
                <h4 className="text-sm font-bold text-v2-green">Titik kerja</h4>
                <p className="mt-4 text-lg leading-relaxed text-v2-ink-2">
                  {division.challenge}
                </p>
              </div>
              <div className="min-w-0 px-6 py-7 sm:p-10">
                <h4 className="text-sm font-bold text-v2-green">
                  Yang dikerjakan di kelas
                </h4>
                <ol className="mt-4 grid gap-3 sm:grid-cols-2">
                  {division.useCases.map((useCase, caseIndex) => (
                    <li
                      key={useCase}
                      className="grid min-w-0 grid-cols-[24px_1fr] gap-3 rounded-xl bg-v2-paper-2 p-4"
                    >
                      <span className="pt-0.5 text-xs font-bold text-v2-green tabular-nums">
                        {String(caseIndex + 1).padStart(2, "0")}
                      </span>
                      <span className="text-sm leading-relaxed">{useCase}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="grid gap-6 border-t border-v2-rule bg-v2-green-soft px-6 py-6 sm:px-10 min-[900px]:grid-cols-2 min-[900px]:gap-10">
              <div>
                <h4 className="flex items-center gap-2 text-xs font-bold text-v2-green">
                  <Check size={16} aria-hidden="true" />
                  Yang ditinjau setelah kelas
                </h4>
                <p className="mt-2 text-base font-bold text-v2-forest">
                  {division.measure}
                </p>
              </div>
              <div>
                <h4 className="text-xs font-bold text-v2-green">
                  Tools latihan
                </h4>
                <p className="mt-2 text-base font-semibold text-v2-forest">
                  {division.tools.join(", ")}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 sm:px-10">
              <a
                href={`/specialist/${division.id === "hr" ? "human-capital" : division.id}`}
                className="inline-flex min-h-11 items-center text-sm font-bold text-v2-green underline underline-offset-4"
              >
                Lihat halaman lengkap {division.short}
              </a>
              <AppButton
                href={`#${V2_FORM_ANCHOR}`}
                variant="forestV2"
                size="cta"
                trackPlacement="programs"
                onClick={() =>
                  preselectLeadForm({
                    interest: "train",
                    program: divisionProgram(division.id),
                  })
                }
              >
                Bahas program {division.short}{" "}
                <ArrowRight size={17} aria-hidden="true" />
              </AppButton>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
