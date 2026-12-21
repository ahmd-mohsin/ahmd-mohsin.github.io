import { ReactNode } from "react";
import { Section } from "@/components/Section";

const ext = (href: string, label: string) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="link">{label}</a>
);

const newsItems: { date: string; content: ReactNode }[] = [
  { date: "Dec 2026", content: <>Contributor to {ext("https://sciences-last-exam.org/", "Science’s Last Exam")}, an evaluation of AI agents on end-to-end scientific research, and to {ext("https://asibench.apexin.ai/", "ASI-Bench")}, a benchmark of project-level AI for science agents. Both papers will appear in early 2027.</> },
  { date: "Dec 2026", content: "Two papers accepted at ICLR 2027: General Preference Reinforcement Learning and Teaching Agents to Code Reliably." },
  { date: "Dec 2026", content: "Adaptive Replay Refinement, a test-time method that splits compute between revising an answer and sampling a new one, accepted at Findings of ACL." },
  { date: "Dec 2026", content: "AgentPersonaBench, a benchmark for persona-driven user simulation, accepted at AAAI Social Simulations." },
  { date: "2026", content: "Mentoring CS-433 Machine Learning course projects at EPFL." },
  { date: "2026", content: "Two papers accepted at CoLM 2026: MicroVerse (identity drift in long-horizon multi-agent simulations) and PersonaEval (persona-based user simulation for evaluating interactive applications)." },
  { date: "2026", content: "Awarded the MATS Research Fellowship for Winter 2027." },
  { date: "2026", content: "CU-DPO (Continuous-Utility Direct Preference Optimization) accepted at EMNLP 2026." },
  { date: "2026", content: "Recognized as a Silver Reviewer at ICML 2026." },
  { date: "2026", content: "Knight-Hennessy Fellowship finalist." },
  { date: "2026", content: "Served as an Area Chair for ICASSP and NeurIPS 2025." },
  { date: "2026", content: "Selected as a Qualcomm Fellowship finalist." },
  { date: "2026", content: "Serving as Workshop Co-Chair for VTC Fall 2026 in Boston." },
  { date: "Sep 2025", content: "Served as a member of the Technical Program Committee at NeurIPS 2025 and also as a NeurIPS reviewer." },
  { date: "Aug 2025", content: "Received the Exemplary Reviewer recognition for IEEE Wireless Communications Letters 2025." },
  { date: "Jul 2025", content: "Added as a founding member of the IEEE Special Interest Group on AI-driven TN-NTN Networks." },
  { date: "Jul 2025", content: 'Paper accepted at ICML 2025 on "Continual Learning for Wireless Channel Estimation," along with a student travel grant to ICML.' },
  { date: "May 2025", content: "Received an ICC student travel grant for Montreal and a best workshop paper award for RAG-optimized wireless environment perception." },
  { date: "Jan 2025", content: "Two papers on Hierarchical Deep RL and Joint Source Compression accepted at AAAI 2025 in Philadelphia." },
  { date: "Dec 2024", content: "Two papers on diffusion-based Langevin dynamics and minPMAC optimization accepted at IEEE ICASSP 2025 in India." },
  { date: "Dec 2024", content: "Awarded a Globecom 2024 travel grant for travel to Cape Town." },
  { date: "Sep 2024", content: "Received a Best Poster Award nomination at the 6G Summit in Abu Dhabi." },
  { date: "Apr 2024", content: "Awarded the Rector's Gold Medal for best undergraduate thesis." },
  { date: "Jan 2024", content: "Accepted to Stanford with the Stanford Graduate Fellowship." },
  { date: "Aug 2022", content: "First paper accepted at ICDAR 2023, outperforming Microsoft's DiT on table recognition tasks." },
  { date: "Oct 2021", content: "Received the ECAT Scholarship for ranking among the top 10 in Pakistan in the engineering category test." },
  { date: "Jun 2021", content: "Received the President's Medal for ranking among the top 3 students across Pakistan at the HSSC level." },
  { date: "2021 – 2023", content: "Awarded the NUST scholarship for maintaining a 4.0 GPA." },
];

const INITIAL_COUNT = 4;

function NewsList({ start, end }: { start: number; end?: number }) {
  return (
    <ul className="divide-y divide-[var(--c-rule)]">
      {newsItems.slice(start, end).map((item, i) => (
        <li
          key={`${item.date}-${start + i}`}
          className="grid gap-1 py-3.5 first:pt-0 sm:grid-cols-[100px_minmax(0,1fr)] sm:gap-x-6"
          data-testid={`card-news-${start + i}`}
        >
          <span className="ui-sans pt-1 text-[14px] text-[var(--c-muted)]">{item.date}</span>
          <p className="text-[18px] leading-relaxed">{item.content}</p>
        </li>
      ))}
    </ul>
  );
}

export function NewsSection() {
  return (
    <Section id="news" title="Recently">
      <NewsList start={0} end={INITIAL_COUNT} />
      {newsItems.length > INITIAL_COUNT && (
        <details className="mt-3">
          <summary className="ui-sans w-fit cursor-pointer text-[14px] text-[var(--c-link)] underline-offset-4 hover:underline">
            Earlier updates <span className="text-[var(--c-muted)]">({newsItems.length - INITIAL_COUNT})</span>
          </summary>
          <div className="mt-6"><NewsList start={INITIAL_COUNT} /></div>
        </details>
      )}
    </Section>
  );
}
