import { TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

// Data gaps and warnings under a revenue widget; renders nothing when there is nothing to say.
export default function RevenueNotesOS({ notes, className }: { notes: { key: string; text: ReactNode }[]; className?: string }) {
  if (notes.length === 0) return null;
  return (
    <ul className={`flex flex-col gap-2 ${className ?? ""}`}>
      {notes.map((note) => (
        <li key={note.key} className="flex gap-2 text-xs leading-relaxed text-gray-600 dark:text-zinc-300">
          <TriangleAlert size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-kuning" />
          <span className="min-w-0">{note.text}</span>
        </li>
      ))}
    </ul>
  );
}
