import Label from "@/components/labels/Label";

export default function AgentStatusLabelOS({ active }: { active: boolean }) {
  return <Label variant={active ? "hijau" : "gray"}>{active ? "Aktif" : "Nonaktif"}</Label>;
}
