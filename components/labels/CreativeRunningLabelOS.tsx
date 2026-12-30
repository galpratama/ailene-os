import Label from "@/components/labels/Label";

// Whether the ad still delivers (isRunning), which Meta's own "active" status does not tell.
export default function CreativeRunningLabelOS({ running }: { running: boolean }) {
  return <Label variant={running ? "hijau" : "gray"}>{running ? "Running" : "Not running"}</Label>;
}
