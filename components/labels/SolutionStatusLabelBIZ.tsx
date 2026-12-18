import Label from "@/components/labels/Label";
import type { ReactNode } from "react";

export default function SolutionStatusLabelBIZ({
  tone,
  children,
}: {
  tone: "problem" | "checked";
  children: ReactNode;
}) {
  return (
    <Label
      variant={tone === "checked" ? "hijau" : "kuning"}
      className={
        tone === "checked"
          ? "chk !whitespace-normal !border-transparent !bg-v2-green-soft !text-v2-checked-ink"
          : "!inline-flex !whitespace-normal !border-transparent !bg-v2-amber-soft !text-v2-amber"
      }
    >
      {children}
    </Label>
  );
}
