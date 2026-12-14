import type { ReactNode } from "react";

// One settings row: what the setting is for on the left, its fields on the right; stacks when its @container parent is narrow.
export default function SettingsSectionOS({ id, title, description, aside, children }: { id: string; title: string; description: ReactNode; aside?: ReactNode; children: ReactNode }) {
  return <section aria-labelledby={id} className="grid gap-4 border-b border-line-soft py-6 last:border-b-0 @3xl:grid-cols-[15rem_minmax(0,1fr)] @3xl:gap-8">
    <div className="space-y-1.5">
      <h3 id={id} className="text-sm font-semibold text-gray-900 dark:text-zinc-100">{title}</h3>
      <div className="text-xs leading-relaxed text-gray-500 dark:text-zinc-400">{description}</div>
      {aside}
    </div>
    <div className="min-w-0 space-y-2">{children}</div>
  </section>;
}
