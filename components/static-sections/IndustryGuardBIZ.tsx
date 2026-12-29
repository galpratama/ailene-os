import { ShieldCheck } from "lucide-react";

export default function IndustryGuardBIZ({
  copy,
  rules,
}: {
  copy: string;
  rules: string[];
}) {
  return (
    <section className="band" aria-labelledby="guard-h">
      <div className="wrap">
        <div className="ind-guard">
          <div className="halftone" aria-hidden="true" />
          <div>
            <h2 id="guard-h">Yang dijaga sejak hari pertama</h2>
            <p>
              {copy} Kebijakannya selaras UU PDP, detailnya ada di{" "}
              <a href="/governance">Keamanan data</a>.
            </p>
          </div>
          <ul>
            {rules.map((rule) => (
              <li key={rule}>
                <ShieldCheck size={20} strokeWidth={1.75} aria-hidden="true" />
                {rule}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
