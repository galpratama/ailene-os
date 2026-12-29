"use client";

import { useId } from "react";

interface AppRangeProps {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}

export default function AppRange({
  label,
  value,
  display,
  min,
  max,
  step = 1,
  onChange,
}: AppRangeProps) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[15px] text-v2-ink-2">
          {label}
        </label>
        <output htmlFor={id} className="shrink-0 font-bold tabular-nums">
          {display}
        </output>
      </div>
      <input
        id={id}
        type="range"
        className="h-11 w-full cursor-pointer accent-v2-green"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={display}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}
