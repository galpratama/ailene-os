import AppButton from "@/components/buttons/AppButton";

export default function WhatsAppErrorOS({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return <div role="alert" className="space-y-3 rounded-xl border border-line bg-card-bg p-5 text-sm">
    <p>{error instanceof Error ? error.message : "Data WhatsApp tidak dapat dimuat."}</p>
    <AppButton type="button" variant="outline" size="sm" onClick={onRetry}>Coba lagi</AppButton>
  </div>;
}
