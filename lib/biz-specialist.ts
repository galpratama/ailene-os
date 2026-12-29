import { specialistContent } from "@/data/biz-specialist-content";

// Published research, always shown with its source; never an Ailene result.
export interface SpecialistFigure {
  value: string;
  text: string;
  source: string;
  url: string;
}

export type SpecialistWindowBody =
  | { kind: "report"; headline: string; bars: number[]; figures: Figure[] }
  | { kind: "rank"; rows: [name: string, width: number, value: string][] }
  | {
      kind: "steps";
      rows: [name: string, person: string, due: string, done?: boolean][];
    }
  | {
      kind: "rows";
      rows: [name: string, value: string, status: string, warn?: boolean][];
    }
  | { kind: "chart"; figures: Figure[] }
  | {
      kind: "doc";
      headline: string;
      lines: [text: string, tag?: string, warn?: boolean][];
    }
  | { kind: "chat"; rows: [text: string, me?: boolean][]; source: string }
  | {
      kind: "quadrant";
      axes: [x: string, y: string];
      points: [label: string, x: number, y: number, best?: boolean][];
    }
  | { kind: "code"; lines: [text: string, change?: "add" | "del"][] }
  | {
      kind: "calendar";
      posts: Record<number, "a" | "b" | "c">;
      legend: [string, string, string];
    }
  | { kind: "gallery"; items: [label: string, caption: string][]; play?: true }
  | { kind: "scale"; rows: [from: string, to: string, at: number][] };
type Figure = [label: string, value: string, warn?: boolean];

export interface SpecialistWindow {
  title: string;
  sub: string;
  badge: string;
  chip?: string;
  note?: {
    icon: "search" | "mail" | "check" | "alert";
    title: string;
    text: string;
    foot: string;
  };
  body: SpecialistWindowBody;
}

export interface SpecialistContent {
  // Set when the hero object is cut off by the hero's lower edge instead of floating.
  grounded?: true;
  lead: string;
  story: {
    title: string;
    copy: [string, string];
    group: string;
    when: string;
    caption: string;
    chat: [from: string, time: string, text: string, me?: boolean][];
  };
  approach: {
    title: string;
    copy: string;
    steps: [title: string, copy: string][];
  };
  acts: Record<
    string,
    { kpi: string; metric?: SpecialistFigure; window: SpecialistWindow }
  >;
  quote: {
    text: string;
    name: string;
    role: string;
    source: string;
    url: string;
  };
  returns: SpecialistFigure[];
  roi: { hours: string; people: number; hoursValue: number; salary: number };
  industries: { copy: string; tiles: Record<string, string> };
  final: string;
}

export function getSpecialistContent(slug: string): SpecialistContent {
  const content = specialistContent[slug];
  if (!content) throw new Error(`No specialist content for ${slug}`);
  return content;
}
