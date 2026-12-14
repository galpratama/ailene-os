import AppButton from "@/components/buttons/AppButton";
import { RefreshCw, TriangleAlert } from "lucide-react";

export default function WhatsAppErrorOS({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return <div role="alert" className="flex flex-wrap items-start gap-3 rounded-xl border border-line bg-card-bg p-4 text-sm">
    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-merah-t text-merah dark:bg-red-950/40 dark:text-red-300"><TriangleAlert size={16} aria-hidden="true" /></span>
    <div className="min-w-0 flex-1 space-y-2.5">
      <div><p className="font-medium text-gray-900 dark:text-zinc-100">Data belum bisa dimuat</p><p className="mt-0.5 text-xs text-gray-500 dark:text-zinc-400">{error instanceof Error ? error.message : "Data WhatsApp tidak dapat dimuat."}</p></div>
      <AppButton type="button" variant="outline" size="sm" onClick={onRetry}><RefreshCw size={13} />Coba lagi</AppButton>
    </div>
  </div>;
}
