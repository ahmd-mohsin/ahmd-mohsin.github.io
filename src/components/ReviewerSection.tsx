import { Section } from "@/components/Section";
import { ReactNode } from "react";

const conferences = ["AAAI", "ICDAR", "NeurIPS", "ICML (Silver Reviewer)", "ICLR", "KDD", "CoLM"];
const journals = [
  "IEEE Transactions on Artificial Intelligence",
  "Transactions on Machine Learning Research",
  "Applied Artificial Intelligence",
];
const travelGrants = [
  "IEEE GLOBECOM 2024 (Cape Town, South Africa)",
  "IEEE ICC 2025 (Canada)",
  "Stanford Conference Travel Grant 2025",
  "IEEE ICC 2026 (Glasgow, Scotland)",
];
const awards = [
  "Stanford Graduate Fellowship",
  "Qualcomm Fellowship",
  "Knight-Hennessy Fellowship, finalist",
  "President's Medal, third position nationwide in pre-engineering",
  "6G Summit Abu Dhabi, Best Poster nomination",
  "IEEE ICC Canada, Best Workshop Paper Award",
  "IEEE Communications Society Competition, honorary mention",
  "IEEE FIT 2026, Best Main Conference Paper Award",
  "Rector's Gold Medal, best final-year project cohort (NUST, 2024)",
  "HSSC Federal Board Scholarship (PKR 200,000)",
  "STEP-ECAT Scholarship, top 10 engineering candidates nationwide (PKR 200,000)",
];
const tpc = ["NeurIPS 2025", "ICASSP 2026"];
const leadership = [
  "Workshop Co-Chair, IEEE ICC 2026",
  "Area Chair, ICASSP 2026 and NeurIPS 2025",
];

function Sub({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-3 text-[22px] font-medium leading-snug">{label}</h3>
      {children}
    </div>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-4 text-[17px] marker:text-[var(--c-muted)]">
      {items.map((it) => (
        <li key={it}>{it}</li>
      ))}
    </ul>
  );
}

export function ReviewerSection() {
  return (
    <Section id="reviewer" title="Service & Awards">
      <div className="grid gap-8 md:grid-cols-2 md:gap-10">
        <div className="space-y-7">
          <Sub label="Reviewing">
            <p className="text-[17px] leading-relaxed">{conferences.join(", ")}.</p>
            <p className="mt-3 text-[17px] leading-relaxed text-[var(--c-muted)]">{journals.join("; ")}.</p>
          </Sub>
          <Sub label="Committees & leadership">
            <List items={leadership} />
            <p className="mt-3 text-[17px] leading-relaxed text-[var(--c-muted)]">Technical program committee: {tpc.join(", ")}.</p>
          </Sub>
        </div>
        <div className="space-y-6 border-t border-[var(--c-rule)] pt-7 md:border-l md:border-t-0 md:pl-8 md:pt-0">
          <Sub label="Awards & recognition">
            <List items={awards.slice(0, 3)} />
            <details className="mt-4">
              <summary className="ui-sans w-fit cursor-pointer text-[14px] text-[var(--c-link)] underline-offset-4 hover:underline">
                More recognitions ({awards.length - 3})
              </summary>
              <div className="mt-4"><List items={awards.slice(3)} /></div>
            </details>
          </Sub>
          <details className="border-t border-[var(--c-rule)] pt-4">
            <summary className="ui-sans w-fit cursor-pointer text-[14px] text-[var(--c-link)] underline-offset-4 hover:underline">
              Travel grants ({travelGrants.length})
            </summary>
            <div className="mt-4"><List items={travelGrants} /></div>
          </details>
        </div>
      </div>
    </Section>
  );
}
