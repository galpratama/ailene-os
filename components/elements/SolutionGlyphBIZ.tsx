import {
  IconAd,
  IconCalendar,
  IconChartBar,
  IconChartDots,
  IconChartFunnel,
  IconChecklist,
  IconCode,
  IconFileText,
  IconMail,
  IconMessage,
  IconPhoto,
  IconPresentation,
  IconRoute,
  IconSettings,
  IconTable,
  IconVideo,
  IconBuildingFactory,
  IconCircles,
  IconChartLine,
} from "@tabler/icons-react";
import type { MockupKind } from "@/lib/biz-solutions";

const icons = {
  ads: IconAd,
  video: IconVideo,
  calendar: IconCalendar,
  photo: IconPhoto,
  voice: IconSettings,
  quadrant: IconChartDots,
  doc: IconFileText,
  deck: IconPresentation,
  sheet: IconTable,
  chart: IconChartLine,
  funnel: IconChartFunnel,
  chat: IconMessage,
  checklist: IconChecklist,
  table: IconTable,
  flow: IconRoute,
  email: IconMail,
  cluster: IconCircles,
  code: IconCode,
  kpi: IconChartBar,
  site: IconBuildingFactory,
};

export default function SolutionGlyphBIZ({
  kind,
}: {
  kind: MockupKind | "site";
}) {
  const Icon = icons[kind];
  return <Icon className="gl" stroke={1.7} aria-hidden="true" />;
}
