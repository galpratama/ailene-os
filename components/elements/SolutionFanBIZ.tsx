"use client";

import SolutionGlyphBIZ from "@/components/elements/SolutionGlyphBIZ";
import type { MockupKind } from "@/lib/biz-solutions";
import { useEffect, useRef } from "react";

export default function SolutionFanBIZ({
  title,
  input,
  inputKind,
  items,
  foot,
}: {
  title: string;
  input: string;
  inputKind: MockupKind | "site";
  items: { href: string; kind: MockupKind; label: string }[];
  foot: string;
}) {
  const body = useRef<HTMLDivElement>(null);
  const lines = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const element = body.current;
    const svg = lines.current;
    if (!element || !svg) return;
    const draw = () => {
      const rect = element.getBoundingClientRect();
      const source = element.querySelector(".fan-in")!.getBoundingClientRect();
      const x = source.right - rect.left;
      const y = source.top + source.height / 2 - rect.top;
      svg.replaceChildren(
        ...Array.from(element.querySelectorAll(".fan-out a"), (target) => {
          const r = target.getBoundingClientRect();
          const endX = r.left - rect.left;
          const endY = r.top + r.height / 2 - rect.top;
          const mid = (x + endX) / 2;
          const path = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "path",
          );
          path.setAttribute(
            "d",
            `M${x} ${y} C${mid} ${y} ${mid} ${endY} ${endX} ${endY}`,
          );
          return path;
        }),
      );
    };
    const observer = new ResizeObserver(draw);
    observer.observe(element);
    draw();
    return () => observer.disconnect();
  }, [items]);
  return (
    <div className="ui glass fan" aria-label={title}>
      <div className="ui-head">
        {title}
        <span>Dikerjakan tim Anda</span>
      </div>
      <div className="fan-body" ref={body}>
        <div className="fan-in">
          <SolutionGlyphBIZ kind={inputKind} />
          <span>{input}</span>
        </div>
        <svg ref={lines} className="fan-lines" aria-hidden="true" />
        <ul className="fan-out">
          {items.map((item) => (
            <li key={item.href}>
              <a href={item.href}>
                <SolutionGlyphBIZ kind={item.kind} />
                <span>{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="ui-foot">{foot}</div>
    </div>
  );
}
