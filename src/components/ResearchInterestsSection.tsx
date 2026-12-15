import { Section } from "@/components/Section";

const interests = [
  {
    title: "Preference Optimization and Test-Time Scaling",
    shortTitle: "Learning to reason",
    summary: "Preference learning, reinforcement learning, and adaptive compute: how to make language models reason better, within a budget.",
    desc: "Designing sample-efficient preference-learning and reinforcement-learning methods for aligning language-model reasoning, and adaptive test-time compute methods that dynamically control inference depth, tool invocation, and verification under strict budgets. I am interested in how post-training and inference-time search jointly shape reasoning, and in principled trade-offs among accuracy, latency, and reliability.",
  },
  {
    title: "RL Infrastructure for Agentic Systems and Coding Agents",
    shortTitle: "Agents in the real world",
    summary: "RL environments, reliable coding agents, and tools to audit their behavior. I build Crucible, an open reinforcement-learning infrastructure.",
    desc: "I build Crucible, an open reinforcement-learning infrastructure. It post-trains agents on long, multi-step tasks from real enterprise work. The agents operate in stateful worlds of databases, workspaces, and browsers. Sandboxes isolate model-written code, and a grader-integrity protocol stops a policy from changing its own verifier. At Amazon AGI, I study how coding agents turn test-time compute into solved tasks, and how to train these behaviors with supervised and reinforcement post-training. I also work on runtime monitoring of coding agents at the MATS Fellowship.",
  },
  {
    title: "AI Alignment, Benchmarking, and Recursive Self-Improvement",
    shortTitle: "Measuring alignment",
    summary: "Evaluating what models learn, how they behave across people and settings, and whether self-improvement really compounds.",
    desc: "Developing persona-based benchmarks and user-simulation frameworks that evaluate how models behave across diverse populations and interactive settings. I am broadly interested in AI alignment, including calibrated uncertainty and reducing sycophancy, and in measurement methodology that makes alignment progress observable and reproducible. I also study recursive self-improvement, measuring whether models genuinely compound when trained on their own outputs and separating real self-improvement from search and coverage effects under matched compute.",
  },
];

export function ResearchInterestsSection() {
  return (
    <Section id="research-interests" title="Questions I work on">
      <div className="research-themes">
        {interests.map((interest) => (
          <div key={interest.title} className="research-theme">
            <h3 className="text-[1.2rem] font-medium leading-snug mb-3">{interest.shortTitle}</h3>
            <p className="text-[.95rem] leading-relaxed text-[var(--c-muted)]">{interest.summary}</p>
            <details className="mt-4">
              <summary className="text-label text-[var(--c-link)]">More about this work</summary>
              <div className="mt-4 text-[.95rem] leading-relaxed">
                <p className="font-medium mb-2">{interest.title}</p>
                <p>{interest.desc}</p>
                {interest.shortTitle === "Agents in the real world" && <a href="/crucible/" className="link text-label inline-block mt-3">Explore Crucible</a>}
              </div>
            </details>
          </div>
        ))}
      </div>
    </Section>
  );
}
