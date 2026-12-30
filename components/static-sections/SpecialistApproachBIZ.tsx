import type { SpecialistContent } from "@/lib/biz-specialist";
import {
  CalendarCheck,
  Check,
  Database,
  FileSpreadsheet,
  Handshake,
  HardHat,
  Headset,
  Landmark,
  LayoutGrid,
  Mail,
  Megaphone,
  MessageSquare,
  Package,
  Pickaxe,
  Presentation,
  Scale,
  ShoppingBasket,
  Sigma,
  Terminal,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

function Node({
  x,
  y,
  icon: Icon,
}: {
  x: number;
  y: number;
  icon: LucideIcon;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect className="node" x={-13} y={-13} width={26} height={26} />
      <Icon x={-6} y={-6} width={12} height={12} strokeWidth={1.75} />
    </g>
  );
}

function Hub({ x, y, icon: Icon }: { x: number; y: number; icon: LucideIcon }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect className="hub" x={-18} y={-18} width={36} height={36} />
      <Icon x={-9} y={-9} width={18} height={18} strokeWidth={2} />
    </g>
  );
}

function MapArt({ hub }: { hub: LucideIcon }) {
  return (
    <>
      <circle className="wire" cx={210} cy={102} r={72} />
      <path className="sweep" d="M210 102 L174 39.6 A72 72 0 0 1 246 39.6 Z" />
      <Hub x={210} y={102} icon={hub} />
      <Node x={210} y={30} icon={FileSpreadsheet} />
      <Node x={282} y={102} icon={Database} />
      <Node x={210} y={174} icon={UserRound} />
      <Node x={138} y={102} icon={Mail} />
    </>
  );
}

const sources: { y: number; icon: LucideIcon }[] = [
  { y: 34, icon: FileSpreadsheet },
  { y: 68, icon: Database },
  { y: 102, icon: MessageSquare },
  { y: 136, icon: CalendarCheck },
  { y: 170, icon: Mail },
];

function TraceArt({ hub }: { hub: LucideIcon }) {
  return (
    <>
      <path className="wire" d="M113 102 H177" />
      {sources.map(({ y }) => (
        <path
          key={y}
          className="wire flow"
          d={`M203 102 C250 102 250 ${y} 310 ${y}`}
        />
      ))}
      <Hub x={95} y={102} icon={hub} />
      <Node x={190} y={102} icon={Check} />
      {sources.map(({ y, icon }) => (
        <Node key={y} x={323} y={y} icon={icon} />
      ))}
    </>
  );
}

function ProofArt({ hub }: { hub: LucideIcon }) {
  return (
    <>
      <rect className="sheet" x={78} y={50} width={90} height={106} />
      <polyline
        className="wire"
        points="78,122 85,100 91,108 102,74 112,130 119,119 124,135 135,106 140,128 144,101 150,139 156,121 161,142 168,122"
      />
      <path className="wire" d="M174 102 H190 M230 102 H246" />
      <Hub x={210} y={102} icon={hub} />
      <rect className="sheet" x={254} y={50} width={90} height={106} />
      <path
        className="area"
        d="M254 150 L265 144 L278 133 L298 126 L330 92 L344 62 V156 H254 Z"
      />
      <polyline
        className="trend"
        pathLength={1}
        points="254,150 265,144 278,133 298,126 330,92 344,62"
      />
      <Presentation x={322} y={26} width={16} height={16} strokeWidth={1.75} />
    </>
  );
}

// The mark in the centre of each drawing belongs to the division or industry.
const hubs: Record<string, LucideIcon> = {
  specialist: LayoutGrid,
  executive: Landmark,
  sales: Handshake,
  marketing: Megaphone,
  "human-capital": UsersRound,
  finance: Sigma,
  operations: Package,
  it: Terminal,
  legal: Scale,
  "customer-service": Headset,
  "konstruksi-infrastruktur": HardHat,
  "pertambangan-energi": Pickaxe,
  "perbankan-keuangan": Landmark,
  "fmcg-fnb-ritel": ShoppingBasket,
};
const arts = [MapArt, TraceArt, ProofArt];

export default function SpecialistApproachBIZ({
  slug,
  approach,
}: {
  slug: string;
  approach: SpecialistContent["approach"];
}) {
  return (
    <section className="trace" aria-labelledby="trace-h">
      <div className="wrap trace-head">
        <div>
          <p className="trace-eyebrow">Cara kami bekerja</p>
          <h2 id="trace-h">{approach.title}</h2>
        </div>
        <p>{approach.copy}</p>
      </div>
      <div className="wrap">
        <ol className="trace-cards">
          {approach.steps.map(([title, copy], i) => {
            const Art = arts[i];
            return (
              <li key={title}>
                <svg viewBox="0 0 420 204" fill="none" aria-hidden="true">
                  <Art hub={hubs[slug]} />
                </svg>
                <div>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
