"use client";

import Image from "next/image";
import { useEffect, useState, type KeyboardEvent, type ReactNode } from "react";

interface DivisionTab {
  slug: string;
  label: string;
  panel: ReactNode;
}

// Ads and older pages link to #hr and #silabus-hr as well as #human-capital.
function slugFromHash() {
  const id = window.location.hash.slice(1).replace(/^silabus-/, "");
  return id === "hr" ? "human-capital" : id;
}

// Scrolls the tab strip sideways only, so the page itself never jumps.
function reveal(slug: string) {
  const tab = document.getElementById(`lab-tab-${slug}`);
  tab?.parentElement?.scrollTo({ left: tab.offsetLeft - 16 });
  return tab;
}

export default function SpecialistDivisionTabsBIZ({
  tabs,
}: {
  tabs: DivisionTab[];
}) {
  const [active, setActive] = useState(tabs[0].slug);

  useEffect(() => {
    const sync = () => {
      const slug = slugFromHash();
      if (!tabs.some((tab) => tab.slug === slug)) return;
      setActive(slug);
      requestAnimationFrame(() => {
        document.getElementById("silabus")?.scrollIntoView();
        reveal(slug);
      });
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [tabs]);

  const select = (slug: string) => {
    setActive(slug);
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}#${slug}`,
    );
    return reveal(slug);
  };

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const last = tabs.length - 1;
    const next = {
      ArrowDown: index === last ? 0 : index + 1,
      ArrowRight: index === last ? 0 : index + 1,
      ArrowUp: index === 0 ? last : index - 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(tabs[next].slug)?.focus();
  };

  return (
    <div className="lab">
      <div role="tablist" aria-label="Pilih divisi">
        {tabs.map(({ slug, label }, index) => (
          <button
            key={slug}
            id={`lab-tab-${slug}`}
            type="button"
            role="tab"
            aria-selected={slug === active}
            aria-controls={`lab-panel-${slug}`}
            tabIndex={slug === active ? 0 : -1}
            onClick={() => select(slug)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            <Image
              src={`/biz/specialist/${slug}.webp`}
              alt=""
              width={960}
              height={1120}
            />
            {label}
          </button>
        ))}
      </div>
      {tabs.map(({ slug, panel }) => (
        <div
          key={slug}
          id={`lab-panel-${slug}`}
          role="tabpanel"
          aria-labelledby={`lab-tab-${slug}`}
          hidden={slug !== active}
          tabIndex={0}
          className="lab-panel"
        >
          {panel}
        </div>
      ))}
    </div>
  );
}
