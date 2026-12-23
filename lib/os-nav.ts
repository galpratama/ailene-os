import {
  BookOpen,
  Building2,
  Calculator,
  ChartNoAxesCombined,
  ClipboardList,
  FileText,
  GraduationCap,
  LayoutGrid,
  Library,
  ListOrdered,
  LucideIcon,
  Newspaper,
  Receipt,
  Settings,
  ShieldCheck,
  SquareCheckBig,
  Radar,
  Send,
  TrendingUp,
  Globe2,
  MessageCircle,
  Bot,
  Users,
} from "lucide-react";

export type OSSegment = "B2B" | "B2C";

export type OSNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  segment: OSSegment;
  // Access-role names allowed to see this item; omit for no gating.
  minRoles?: string[];
  // Sub-section label rendered like "Tools"; omit for top-level.
  group?: string;
};

// SidebarOS nav, split by the B2B/B2C toggle (B2C has only Tracking); a shared `group` clusters items into a labeled sub-section.
export const osMainNav: OSNavItem[] = [
  { href: "/", label: "Home", icon: LayoutGrid, exact: true, segment: "B2B" },
  { href: "/tasks", label: "Tasks", icon: SquareCheckBig, segment: "B2B" },
  { href: "/tracking", label: "Tracking", icon: ChartNoAxesCombined, segment: "B2C" },
  { href: "/whatsapp/analytics", label: "Analytics", icon: ChartNoAxesCombined, segment: "B2B", group: "WhatsApp" },
  { href: "/whatsapp/chat", label: "Chat", icon: MessageCircle, segment: "B2B", group: "WhatsApp" },
  { href: "/whatsapp/agents", label: "Agents", icon: Bot, segment: "B2B", group: "WhatsApp", minRoles: ["administrator"] },
  {
    href: "/signals",
    label: "Signals",
    icon: Radar,
    segment: "B2B",
    group: "Business Development",
  },
  {
    href: "/outreach",
    label: "LinkedIn Outreach",
    icon: Send,
    segment: "B2B",
    group: "Business Development",
  },
  {
    href: "/leads/sdr",
    label: "SDR Leads",
    icon: Users,
    segment: "B2B",
    group: "Business Development",
  },
  {
    href: "/leads/bdr",
    label: "BDR Leads",
    icon: Users,
    segment: "B2B",
    group: "Business Development",
  },
  {
    href: "/organizations",
    label: "Company Contact",
    icon: Building2,
    segment: "B2B",
    group: "Business Development",
  },
  {
    href: "/quotations",
    label: "Quotations",
    icon: FileText,
    segment: "B2B",
    group: "Business Development",
  },
  {
    href: "/invoices",
    label: "Invoices",
    icon: Receipt,
    segment: "B2B",
    group: "Business Development",
  },
  {
    href: "/pricing",
    label: "Pricing Calculator",
    icon: Calculator,
    segment: "B2B",
    group: "Business Development",
  },
  {
    href: "/lms",
    label: "LMS",
    icon: BookOpen,
    segment: "B2B",
    group: "Operations",
  },
  {
    href: "/surveys",
    label: "Pre-Training Surveys",
    icon: ClipboardList,
    segment: "B2B",
    group: "Operations",
  },
  {
    href: "/trainers",
    label: "Trainers",
    icon: GraduationCap,
    segment: "B2B",
    group: "Operations",
  },
  {
    href: "/analytics",
    label: "Analytics",
    icon: ChartNoAxesCombined,
    segment: "B2B",
    group: "Marketing",
  },
  {
    href: "/keywords",
    label: "Keywords",
    icon: TrendingUp,
    segment: "B2B",
    group: "Marketing",
  },
  {
    href: "/domain-ranking",
    label: "Domain Ranking",
    icon: Globe2,
    segment: "B2B",
    group: "Marketing",
  },
  {
    href: "/articles",
    label: "Articles",
    icon: Newspaper,
    segment: "B2B",
    minRoles: ["administrator"],
    group: "Marketing",
  },
  {
    href: "/knowledge-center",
    label: "Knowledge Center",
    icon: Library,
    segment: "B2B",
    minRoles: ["administrator"],
    group: "Marketing",
  },
  {
    href: "/users",
    label: "Users & access",
    icon: ShieldCheck,
    segment: "B2B",
    minRoles: ["administrator"],
    group: "Administrator",
  },
  {
    href: "/pipeline-stages",
    label: "Pipeline stages",
    icon: ListOrdered,
    segment: "B2B",
    minRoles: ["administrator"],
    group: "Administrator",
  },
];

export const osToolsNav: OSNavItem[] = [
  { href: "/settings", label: "Settings", icon: Settings, segment: "B2B" },
];
