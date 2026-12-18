import type { MockupKind, MockupParams } from "@/lib/biz-solutions";

function Lines({
  widths = [60, 92, 84, 90, 70, 88, 52],
  highlight = [],
  red = [],
}: {
  widths?: number[];
  highlight?: number[];
  red?: number[];
}) {
  return widths.map((width, i) => (
    <i
      key={i}
      className={`ln mk-i ${highlight.includes(i) ? "hl" : red.includes(i) ? "red" : ""}`}
      style={{ width: `${width}%` }}
    />
  ));
}

// Original HTML/CSS drawings from the v5 reference. These illustrate outputs, never client results.
export default function SolutionMockupBIZ({
  kind,
  params: p = {},
}: {
  kind: MockupKind;
  params?: MockupParams;
}) {
  switch (kind) {
    case "ads":
      return (
        <div className="mk mk-ads">
          {["A", "B", "C"].map((label, i) => (
            <div
              key={label}
              className="mk-ad mk-i"
              style={{
                rotate: `${(i - 1) * 6}deg`,
                left: `calc(50% - 76px + ${i * 22}px)`,
              }}
            >
              <div className={`img g${i + 1}`} />
              <Lines widths={[80, 55]} />
              <b>{label}</b>
            </div>
          ))}
        </div>
      );
    case "video":
      return (
        <div className="mk mk-video">
          <div className="phone mk-i">
            <div className="scr">
              <span className="play" />
              <div className="cap">
                <Lines widths={[70, 45]} />
              </div>
            </div>
          </div>
          <div className="tl mk-i">
            <i />
          </div>
          <div className="clips">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="mk-i" />
            ))}
          </div>
        </div>
      );
    case "calendar":
      return (
        <div className="mk mk-cal">
          <div className="hd">
            <Lines widths={[40]} />
          </div>
          <div className="grid">
            {Array.from({ length: 28 }, (_, i) => (
              <span
                key={i}
                className={`mk-i ${[1, 4, 9, 15, 22].includes(i) ? "d a" : [3, 11, 18, 23].includes(i) ? "d b" : [8, 16, 25].includes(i) ? "d c" : ""}`}
              />
            ))}
          </div>
        </div>
      );
    case "photo":
      return (
        <div className="mk mk-photo">
          {[1, 2, 3].map((i) => (
            <div key={i} className={`ph mk-i p${i}`}>
              <svg viewBox="0 0 40 64">
                <path
                  d="M15 2h10v10c6 3 9 8 9 14v32a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V26c0-6 3-11 9-14z"
                  className="fill-v2-forest"
                />
                <rect
                  x="10"
                  y="32"
                  width="20"
                  height="14"
                  rx="2"
                  className="fill-v2-lime"
                />
              </svg>
            </div>
          ))}
        </div>
      );
    case "voice":
      return (
        <div className="mk mk-voice">
          {[
            ["Formal", "Santai", 62],
            ["Teknis", "Sederhana", 74],
            ["Tenang", "Berani", 40],
          ].map(([a, b, position]) => (
            <div key={a} className="sl mk-i">
              <span>{a}</span>
              <i>
                <b style={{ left: `${position}%` }} />
              </i>
              <span>{b}</span>
            </div>
          ))}
          <div className="chips mk-i">
            <em className="ok">Pakai</em>
            <em className="no">Hindari</em>
          </div>
        </div>
      );
    case "quadrant":
      return (
        <div className="mk mk-quad">
          <div className="q">
            <span className="ax x">{p.axes?.[0] ?? "Dampak"}</span>
            <span className="ax y">{p.axes?.[1] ?? "Usaha"}</span>
            {[
              [22, 30],
              [70, 68],
              [34, 74],
              [72, 22],
            ].map(([x, y], i) => (
              <i
                key={i}
                className={`mk-i ${i === 3 ? "me" : ""}`}
                style={{ left: `${x}%`, top: `${y}%` }}
              />
            ))}
          </div>
        </div>
      );
    case "doc":
      return (
        <div className="mk mk-doc">
          <div className="page">
            <b className="mk-i">{p.t}</b>
            <Lines highlight={p.hl ?? [2, 4]} red={p.red} />
            {p.stamp && <span className="stamp mk-i">{p.stamp}</span>}
          </div>
        </div>
      );
    case "deck":
      return (
        <div className="mk mk-deck">
          <div className="slide">
            <b className="mk-i">{p.t}</b>
            <div className="bars">
              {[40, 62, 55, 82].map((h, i) => (
                <i key={i} className="mk-i" style={{ height: `${h}%` }} />
              ))}
            </div>
            <Lines widths={[70]} />
          </div>
        </div>
      );
    case "sheet":
      return (
        <div className="mk mk-sheet">
          <div className="g">
            {Array.from({ length: 20 }, (_, i) => (
              <span
                key={i}
                className={`mk-i ${(p.flags ?? [6, 13]).includes(i) ? "f" : (p.ok ?? [2, 9, 17]).includes(i) ? "k" : ""}`}
              />
            ))}
          </div>
          {p.note && <em className="mk-i">{p.note}</em>}
        </div>
      );
    case "chart":
      return (
        <div className="mk mk-chart">
          <svg viewBox="0 0 100 56" preserveAspectRatio="none">
            {[
              "M4 50 C30 44 50 40 96 18",
              "M4 50 C30 46 55 42 96 30",
              "M4 50 C34 50 58 50 96 44",
            ].map((d, i) => (
              <path key={d} className={`mk-draw c${i + 1}`} d={d} />
            ))}
          </svg>
          <div className="lg">
            {["A", "B", "C"].map((s, i) => (
              <span key={s} className={`mk-i c${i + 1}`}>
                {s}
              </span>
            ))}
          </div>
        </div>
      );
    case "funnel":
      return (
        <div className="mk mk-funnel">
          {[96, 78, 58, 40, 24].map((w, i) => (
            <i
              key={i}
              className={`mk-i ${i === 2 ? "f" : i === 4 ? "k" : ""}`}
              style={{ width: `${w}%` }}
            />
          ))}
        </div>
      );
    case "chat":
      return (
        <div className="mk mk-chat">
          <div className="q mk-i">
            <Lines widths={[80, 50]} />
          </div>
          <div className="a mk-i">
            <Lines widths={[90, 70, 40]} />
            <span className="src">{p.src ?? "Sumber: SOP"}</span>
          </div>
        </div>
      );
    case "checklist":
      return (
        <div className="mk mk-check">
          {[80, 64, 88, 56, 72].slice(0, p.n ?? 4).map((w, i) => (
            <div key={i} className="r mk-i">
              <span className={`cb ${i < (p.n ?? 4) - 1 ? "on" : ""}`} />
              <i className="ln" style={{ width: `${w}%` }} />
            </div>
          ))}
        </div>
      );
    case "table":
      return (
        <div className="mk mk-table">
          <div className="th">
            <i />
            <i />
            <i />
          </div>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`tr mk-i ${i === (p.best ?? 1) ? "best" : ""}`}
            >
              <i />
              <i />
              <i />
            </div>
          ))}
        </div>
      );
    case "flow":
      return (
        <div className="mk mk-flow">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="contents">
              <span className={`n mk-i ${i === 2 ? "k" : ""}`} />
              {i < 3 && <i className="ar mk-i" />}
            </span>
          ))}
        </div>
      );
    case "email":
      return (
        <div className="mk mk-mail">
          <div className="hd mk-i">
            <span className="av" />
            <Lines widths={[50]} />
          </div>
          <Lines widths={[92, 86, 70]} />
          <span className="tag mk-i">{p.tag ?? "Draf"}</span>
        </div>
      );
    case "cluster":
      return (
        <div className="mk mk-cluster">
          {[
            [16, 30, 18],
            [30, 56, 12],
            [10, 62, 9],
            [56, 22, 16],
            [70, 44, 11],
            [52, 70, 13],
            [76, 74, 9],
            [86, 56, 7],
          ].map(([x, y, s], i) => (
            <i
              key={i}
              className={`mk-i t${i < 3 ? 1 : i < 5 ? 2 : 3}`}
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: s * 2,
                height: s * 2,
              }}
            />
          ))}
        </div>
      );
    case "code":
      return (
        <div className="mk mk-code">
          <b className="mk-i">{p.t ?? "</>"}</b>
          {[60, 72, 80, 54, 40].map((w, i) => (
            <div
              key={i}
              className={`cl mk-i ${i === 1 ? "m" : i === 2 || i === 3 ? "p" : ""}`}
            >
              <i style={{ width: `${w}%` }} />
            </div>
          ))}
        </div>
      );
    case "kpi":
      return (
        <div className="mk mk-kpi">
          {(
            p.cards ?? [
              [54, "Pre"],
              [84, "Post"],
            ]
          ).map(([h, label]) => (
            <div key={label} className="kc mk-i">
              <i style={{ height: `${h}%` }} />
              <span>{label}</span>
            </div>
          ))}
        </div>
      );
  }
}
