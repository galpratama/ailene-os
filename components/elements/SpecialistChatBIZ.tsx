import type { SpecialistContent } from "@/lib/biz-specialist";

export default function SpecialistChatBIZ({
  story,
}: {
  story: SpecialistContent["story"];
}) {
  return (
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
  );
}
