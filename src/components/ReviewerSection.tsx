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
      <h3 className="text-[1.1rem] font-semibold leading-snug mb-1">{label}</h3>
      {children}
    </div>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="pl-5 list-disc marker:text-[#8a8378] space-y-1">
      {items.map((it) => (
        <li key={it}>{it}</li>
      ))}
    </ul>
  );
}

export function ReviewerSection() {
  return (
    <Section id="reviewer" title="Service & Awards">
      <div className="space-y-6">
        <Sub label="Reviewing">
          <p>
            Conferences: {conferences.join(", ")}.
            <br />
            Journals: {journals.join(", ")}.
          </p>
        </Sub>

        <Sub label="Program committees and leadership">
          <p>Technical program committee: {tpc.join(", ")}.</p>
          <List items={leadership} />
        </Sub>

        <Sub label="Awards and recognitions">
          <List items={awards} />
        </Sub>

        <Sub label="Travel grants">
          <List items={travelGrants} />
        </Sub>
      </div>
    </Section>
  );
}
