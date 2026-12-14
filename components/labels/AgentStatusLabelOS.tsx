import Label from "@/components/labels/Label";

export default function AgentStatusLabelOS({ active, inactiveLabel = "Nonaktif" }: { active: boolean; inactiveLabel?: string }) {
  return <Label variant={active ? "hijau" : "gray"}><span aria-hidden="true" className={`size-1.5 rounded-full bg-current ${active ? "animate-pulse motion-reduce:animate-none" : "opacity-60"}`} />{active ? "Aktif" : inactiveLabel}</Label>;
}
