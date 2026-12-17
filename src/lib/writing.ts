/**
 * writing.ts — content model for the Writing section.
 *
 * Two kinds of local article:
 *   - kind: "blog"  → an essay rendered at /writing/<slug>. Dark pink theme.
 *   - kind: "paper" → a research-paper writeup rendered at /papers/<slug>.
 *                     Black-and-white theme with Stanford-red headings and charts.
 *
 * Both render a custom React body registered by slug in writing/registry.tsx,
 * or Markdown `content` as a fallback. `date` is a display string.
 */

export type PostKind = "blog" | "paper";

export interface Post {
  slug: string;
  title: string;
  kind: PostKind;
  date: string;
  description: string;
  readingTime?: string;
  authors?: string; // for papers
  venue?: string; // for papers, e.g. "ICML 2026"
  external?: string; // optional link out (e.g. arXiv)
  content?: string; // Markdown body fallback
  ogImage?: string; // social-card image under /public
}

export const posts: Post[] = [
  {
    slug: "gprl",
    title: "Reinforcement from preferences",
    kind: "paper",
    date: "December 2026",
    readingTime: "18 min read",
    authors: "Muhammad Ahmed Mohsin",
    venue: "ICLR 2027",
    description:
      "LLM judges and Bradley-Terry reward models can agree with human preference labels and remain poor targets for optimization. Each reduces the reasons behind a preference to a single number. That number conceals the exchange rate between substance, length and style, and it cannot represent cyclic preferences. A policy that optimizes against it exploits the quality that is cheapest to increase, and the score does not reveal the shift.",
    external: "https://arxiv.org/abs/2605.18721",
    ogImage: "/og/gprl.png",
  },
  {
    slug: "plvr",
    title: "Program Learning with Verifiable Rewards",
    kind: "paper",
    date: "November 2026",
    readingTime: "12 min read",
    authors: "Muhammad Ahmed Mohsin",
    venue: "Stanford University",
    description:
      "Small models fail long tool-use tasks because they lack capability or because they lack procedure. Program Learning with Verifiable Rewards (PLVR) writes the procedure from expert traces into a program. An 8B model under that program scores 91.2% on τ² Telecom, next to models up to 120B.",
    external: "https://arxiv.org/abs/2610.19148",
    ogImage: "/og/plvr.png?v=1",
  },
  {
    slug: "cu-dpo",
    title: "Continuous-Utility Direct Preference Optimization",
    kind: "paper",
    date: "September 2026",
    readingTime: "9 min read",
    authors: "Muhammad Ahmed Mohsin, Muhammad Umer, Emily Fox",
    venue: "Stanford University",
    description:
      "Reasoning is not one skill. CU-DPO replaces binary preference labels with continuous utilities over a portfolio of reasoning strategies, recovers the utility-maximizing policy, and lifts strategy-selection accuracy from 35 to 46 percent up to 68 to 78 percent across seven base models.",
    ogImage: "/og/cu-dpo.png?v=2",
  },
  {
    slug: "agents-that-whisper",
    title: "When Agents Learn to Whisper",
    kind: "blog",
    date: "September 2026",
    readingTime: "10 min read",
    description:
      "Reward optimization can teach two agents a private code that looks like English but hides information from a monitor. A cheap partner-swap probe catches it, and the same property that keeps a channel auditable is the one that makes it generalize.",
    ogImage: "/og/agents-that-whisper.png",
  },
  {
    slug: "coverage-preservation-rlvr",
    title: "The Answers Reinforcement Learning Learns to Forget",
    kind: "blog",
    date: "August 2026",
    readingTime: "9 min read",
    description:
      "RLVR raises pass@1 but narrows reasoning coverage. A base-anchored, off-policy support floor preserves the modes GRPO cannot protect, and turns that coverage into a higher continued-RL ceiling.",
    ogImage: "/og/coverage-preservation-rlvr.png",
  },
];

export const blogPosts = posts.filter((p) => p.kind === "blog");
export const paperPosts = posts.filter((p) => p.kind === "paper");

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}
