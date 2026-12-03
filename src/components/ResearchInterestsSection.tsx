import { Section } from "@/components/Section";
import { Sprite, sprites } from "@/components/Sprite";

const interests = [
  {
    title: "Preference Optimization and Test-Time Scaling",
    desc: "Designing sample-efficient preference-learning and reinforcement-learning methods for aligning language-model reasoning, and adaptive test-time compute methods that dynamically control inference depth, tool invocation, and verification under strict budgets. I am interested in how post-training and inference-time search jointly shape reasoning, and in principled trade-offs among accuracy, latency, and reliability.",
  },
  {
    title: "RL Infrastructure for Agentic Systems and Coding Agents",
    desc: "I build Crucible, an open reinforcement-learning infrastructure. It post-trains agents on long, multi-step tasks from real enterprise work. The agents operate in stateful worlds of databases, workspaces, and browsers. Sandboxes isolate model-written code, and a grader-integrity protocol stops a policy from changing its own verifier. At Amazon AGI, I study how coding agents turn test-time compute into solved tasks, and how to train these behaviors with supervised and reinforcement post-training. I also work on runtime monitoring of coding agents at the MATS Fellowship.",
  },
  {
    title: "AI Alignment, Benchmarking, and Recursive Self-Improvement",
    desc: "Developing persona-based benchmarks and user-simulation frameworks that evaluate how models behave across diverse populations and interactive settings. I am broadly interested in AI alignment, including calibrated uncertainty and reducing sycophancy, and in measurement methodology that makes alignment progress observable and reproducible. I also study recursive self-improvement, measuring whether models genuinely compound when trained on their own outputs and separating real self-improvement from search and coverage effects under matched compute.",
  },
];

export function ResearchInterestsSection() {
  return (
    <Section id="research-interests" title="Research">
      {/* Small typing-and-coffee figure beside the first entry; the text wraps around it. */}
      <Sprite
        sheet={sprites.typingCoffee}
        width={120}
        label="Pixel-art animation of me typing at a laptop with a coffee"
        className="float-right ml-5 mb-2 -mt-12"
      />
      <div className="space-y-5">
        {interests.map((interest) => (
          <div key={interest.title}>
            <h3 className="text-[1.1rem] font-semibold leading-snug mb-1">{interest.title}</h3>
            <p>{interest.desc}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
