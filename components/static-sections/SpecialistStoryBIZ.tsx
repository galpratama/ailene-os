import type { ReactNode } from "react";

export default function SpecialistStoryBIZ({
  title,
  copy,
  children,
}: {
  title: string;
  copy: string[];
  children: ReactNode;
}) {
  return (
    <section className="story" aria-labelledby="story-h">
      <div className="wrap">
        <div>
          <h2 id="story-h">{title}</h2>
          {copy.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <p>
            Kami tidak menjual lisensi AI. Tim Anda berlatih dengan tools yang
            sudah dipakai di kantor.
          </p>
        </div>
        <div className="glow-frame">{children}</div>
      </div>
    </section>
  );
}
