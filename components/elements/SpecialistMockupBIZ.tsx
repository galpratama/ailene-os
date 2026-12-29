import type {
  SpecialistWindow,
  SpecialistWindowBody,
} from "@/lib/biz-specialist";
import {
  Check,
  FileText,
  Mail,
  Play,
  Search,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";

const noteIcons: Record<
  NonNullable<SpecialistWindow["note"]>["icon"],
  LucideIcon
> = { search: Search, mail: Mail, check: Check, alert: TriangleAlert };

function Figures({
  items,
}: {
  items: [label: string, value: string, warn?: boolean][];
}) {
  return (
    <ul className="win-figs">
      {items.map(([label, value, warn]) => (
        <li key={label}>
          {label}
          <b className={warn ? "warn" : undefined}>{value}</b>
        </li>
      ))}
    </ul>
  );
}

function Status({ warn, children }: { warn?: boolean; children: string }) {
  return (
    <em className={warn ? "warn" : undefined}>
      {warn && <TriangleAlert size={11} strokeWidth={2.25} />}
      {children}
    </em>
  );
}

function Body({ body }: { body: SpecialistWindowBody }) {
  switch (body.kind) {
    case "report":
      return (
        <>
          <p className="win-title">{body.headline}</p>
          <div className="win-bars">
            {body.bars.map((height, i) => (
              <i key={i} style={{ height: `${height}%` }} />
            ))}
          </div>
          <Figures items={body.figures} />
        </>
      );
    case "rank":
      return (
        <ol className="win-rank">
          {body.rows.map(([name, width, value]) => (
            <li key={name}>
              <span>{name}</span>
              <i>
                <i style={{ width: `${width}%` }} />
              </i>
              <b>{value}</b>
            </li>
          ))}
        </ol>
      );
    case "steps":
      return (
        <ul className="win-steps">
          {body.rows.map(([name, person, due, done]) => (
            <li key={name} className={done ? "done" : undefined}>
              <i>{done && <Check size={12} strokeWidth={3} />}</i>
              <span>{name}</span>
              <small>{person}</small>
              <b>{due}</b>
            </li>
          ))}
        </ul>
      );
    case "rows":
      return (
        <ul className="win-rows">
          {body.rows.map(([name, value, status, warn]) => (
            <li key={name}>
              <span>{name}</span>
              <b>{value}</b>
              <Status warn={warn}>{status}</Status>
            </li>
          ))}
        </ul>
      );
    case "chart":
      return (
        <>
          <svg className="win-chart" viewBox="0 0 480 170" fill="none">
            <path className="grid" d="M0 40 H400 M0 85 H400 M0 130 H400" />
            <path
              className="cone"
              d="M150 104 C230 92 310 58 400 26 V132 C310 124 230 112 150 104 Z"
            />
            <path
              className="past"
              d="M0 134 C40 126 60 130 90 116 S130 108 150 104"
            />
            <path className="up" d="M150 104 C230 92 310 58 400 26" />
            <path className="base" d="M150 104 C230 98 310 84 400 72" />
            <path className="low" d="M150 104 C230 112 310 124 400 132" />
            <circle cx={150} cy={104} r={4} />
            <text x={410} y={31}>
              Optimis
            </text>
            <text x={410} y={77}>
              Dasar
            </text>
            <text x={410} y={137}>
              Hati-hati
            </text>
          </svg>
          <Figures items={body.figures} />
        </>
      );
    case "doc":
      return (
        <>
          <p className="win-title">{body.headline}</p>
          <ul className="win-doc">
            {body.lines.map(([text, tag, warn]) => (
              <li key={text} className={warn ? "mark" : undefined}>
                <span>{text}</span>
                {tag && <Status warn={warn}>{tag}</Status>}
              </li>
            ))}
          </ul>
        </>
      );
    case "chat":
      return (
        <>
          <ul className="win-chat">
            {body.rows.map(([text, me]) => (
              <li key={text} className={me ? "me" : undefined}>
                {text}
              </li>
            ))}
          </ul>
          <p className="win-source">
            <FileText size={13} strokeWidth={2} />
            {body.source}
          </p>
        </>
      );
    case "quadrant":
      return (
        <div className="win-quad">
          {body.points.map(([label, x, y, best]) => (
            <span
              key={label}
              className={`${best ? "best" : ""} ${x > 60 ? "flip" : ""}`}
              style={{ left: `${x}%`, bottom: `${y}%` }}
            >
              {label}
            </span>
          ))}
          <small>{body.axes[0]} →</small>
          <small>{body.axes[1]} ↑</small>
        </div>
      );
    case "code":
      return (
        <ol className="win-code">
          {body.lines.map(([text, change]) => (
            <li key={text} className={change}>
              {text}
            </li>
          ))}
        </ol>
      );
    case "calendar":
      return (
        <>
          <ol className="win-cal">
            {Array.from({ length: 28 }, (_, i) => (
              <li key={i} className={body.posts[i + 1]}>
                {i + 1}
              </li>
            ))}
          </ol>
          <p className="win-legend">
            {body.legend.map((label, i) => (
              <span key={label} className={"abc"[i]}>
                {label}
              </span>
            ))}
          </p>
        </>
      );
    case "gallery":
      return (
        <ul className={`win-gallery ${body.play ? "play" : ""}`}>
          {body.items.map(([label, caption]) => (
            <li key={label}>
              <div>
                <svg viewBox="0 0 40 64">
                  <path d="M15 2h10v10c6 3 9 8 9 14v32a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V26c0-6 3-11 9-14z" />
                  <rect x="6" y="32" width="28" height="15" />
                </svg>
                <b>{label}</b>
                {body.play && (
                  <i>
                    <Play size={11} fill="currentColor" strokeWidth={0} />
                  </i>
                )}
              </div>
              {caption}
            </li>
          ))}
        </ul>
      );
    case "scale":
      return (
        <ul className="win-scale">
          {body.rows.map(([from, to, at]) => (
            <li key={from}>
              <span>{from}</span>
              <i>
                <i style={{ left: `${at}%` }} />
              </i>
              <span>{to}</span>
            </li>
          ))}
        </ul>
      );
  }
}

// Illustrated product windows, after coframe.com. The contents are examples, never client data.
export default function SpecialistMockupBIZ({
  window: { title, sub, badge, chip, note, body },
}: {
  window: SpecialistWindow;
}) {
  const NoteIcon = note && noteIcons[note.icon];
  return (
    <>
      {chip && (
        <div className="win-chip">
          <FileText size={14} strokeWidth={1.75} />
          {chip}
        </div>
      )}
      <div className="win">
        <div className="win-head">
          <b>{title}</b>
          <span>{sub}</span>
          <em>{badge}</em>
        </div>
        <div className="win-body">
          <Body body={body} />
        </div>
      </div>
      {note && NoteIcon && (
        <div className="win-note">
          <b>
            <NoteIcon size={14} strokeWidth={2} />
            {note.title}
          </b>
          {note.text}
          <span>{note.foot}</span>
        </div>
      )}
    </>
  );
}
