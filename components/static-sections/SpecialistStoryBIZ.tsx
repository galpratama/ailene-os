import type { SpecialistContent } from "@/lib/biz-specialist";

export default function SpecialistStoryBIZ({
  story,
}: {
  story: SpecialistContent["story"];
}) {
  return (
    <section className="story" aria-labelledby="story-h">
      <div className="wrap">
        <div>
          <h2 id="story-h">{story.title}</h2>
          {story.copy.map((copy) => (
            <p key={copy}>{copy}</p>
          ))}
          <p>
            Kami tidak menjual lisensi AI. Tim Anda berlatih dengan tools yang
            sudah dipakai di kantor.
          </p>
        </div>
        <div className="glow-frame">
          <figure className="chat">
            <div className="chat-head">
              <b>{story.group}</b>
              <span>{story.when}</span>
            </div>
            <ul>
              {story.chat.map(([from, time, text, me]) => (
                <li key={time} className={me ? "me" : undefined}>
                  <b>
                    {from}
                    <time>{time}</time>
                  </b>
                  {text}
                </li>
              ))}
            </ul>
            <figcaption>{story.caption}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
