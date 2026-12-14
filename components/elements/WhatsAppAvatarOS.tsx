import { labelVariantStyle, type LabelVariant } from "@/components/labels/Label";

const palette: LabelVariant[] = ["hijau", "biru", "ungu", "oranye", "toska", "pink", "kuning"];
const sizes = { sm: "size-9 text-xs", md: "size-11 text-sm", lg: "size-16 text-lg" };

function initials(name: string) {
  const words = name.replace(/[^\p{L}\p{N}\s]/gu, " ").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "#";
  return (words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2)).toUpperCase();
}

// A contact's initials on a stable, subtle label color picked from the name, so the same person keeps one color.
export default function WhatsAppAvatarOS({ name, size = "sm", className }: { name: string; size?: keyof typeof sizes; className?: string }) {
  const hash = [...name].reduce((sum, character) => (sum * 31 + character.charCodeAt(0)) >>> 0, 7);
  const variant = palette[hash % palette.length];
  return <span aria-hidden="true" style={labelVariantStyle(variant)} className={`flex shrink-0 select-none items-center justify-center rounded-full border font-heading font-semibold ${sizes[size]} ${className ?? ""}`}>{initials(name)}</span>;
}
