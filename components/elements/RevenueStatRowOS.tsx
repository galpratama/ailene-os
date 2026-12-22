export type RevenueStat = { label: string; value: string; detail: string; warn?: boolean };

// Headline figures under a top rule; an amber rule marks the one that needs a decision.
export default function RevenueStatRowOS({ stats }: { stats: RevenueStat[] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 xl:grid-cols-6">
      {stats.map((stat) => (
        <div key={stat.label} className={`min-w-0 border-t-2 pt-2 ${stat.warn ? "border-kuning" : "border-gray-900 dark:border-zinc-100"}`}>
          <dt className="text-xs text-gray-500 dark:text-zinc-400">{stat.label}</dt>
          <dd className="font-heading text-2xl font-semibold text-gray-900 dark:text-zinc-100">{stat.value}</dd>
          <dd className="text-xs text-gray-500 dark:text-zinc-400">{stat.detail}</dd>
        </div>
      ))}
    </dl>
  );
}
