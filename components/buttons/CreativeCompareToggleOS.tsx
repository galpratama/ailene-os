import AppButton from "@/components/buttons/AppButton";
import { Check, Plus } from "lucide-react";

// Adds an ad to the comparison or takes it out; disabled once every column is taken.
export default function CreativeCompareToggleOS({ name, compared, disabled, className, onToggle }: { name: string; compared: boolean; disabled: boolean; className?: string; onToggle: () => void }) {
  return (
    <AppButton
      type="button"
      variant={compared ? "primary" : "outline"}
      size="sm"
      className={className}
      aria-pressed={compared}
      aria-label={`Compare ${name}`}
      disabled={disabled && !compared}
      onClick={onToggle}
    >
      {compared ? <Check size={13} aria-hidden="true" /> : <Plus size={13} aria-hidden="true" />}
      Compare
    </AppButton>
  );
}
