import { Section } from "@/components/Section";
import { useState } from "react";

type PaperLink = { label: string; url: string };

type Paper = {
  title: string;
  authors: string;
  venue: string;
  year?: string;
  status?: string;
  links?: PaperLink[];
};

const papers: Paper[] = [
  // LLM Alignment, Preference Optimization, and Reasoning
  {
    title: "General Preference Reinforcement Learning",
    authors: "M. Umer*, M. A. Mohsin*, A. Bilal*, E. Fox",
    venue: "Submitted",
    links: [
      { label: "paper", url: "https://arxiv.org/abs/2605.18721" },
      { label: "pdf", url: "https://arxiv.org/pdf/2605.18721" },
    ],
  },
  {
    title: "Continuous-Utility Direct Preference Optimization",
    authors: "M. A. Mohsin, M. Umer, E. Fox",
    venue: "EMNLP",
    year: "2026",
    links: [
      { label: "paper", url: "https://arxiv.org/abs/2602.00931" },
      { label: "pdf", url: "https://arxiv.org/pdf/2602.00931" },
    ],
  },
  {
    title: "Active Alignment with Bayesian General Preference Models",
    authors: "M. Umer*, M. A. Mohsin*, A. Bilal, E. Vitercik, J. M. Cioffi",
    venue: "Poster",
  },
  {
    title: "Sycophancy Disentanglement in LLMs via Reward Decomposition",
    authors: "M. A. Mohsin*, A. Bilal*, M. Umer, E. Fox",
    venue: "Preprint",
    links: [
      { label: "paper", url: "https://arxiv.org/abs/2604.05279" },
      { label: "pdf", url: "https://arxiv.org/pdf/2604.05279" },
    ],
  },
  {
    title: "Coverage Preservation in RL as an Off-Policy Constraint",
    authors: "M. A. Mohsin, M. Umer, A. Bilal, J. M. Cioffi, E. Fox",
    venue: "In progress",
  },
  // Test-Time Scaling and Coding Agents
  {
    title: "Program Learning with Verifiable Rewards: Distilling Expert Traces into Programs",
    authors: "V. Bhat, M. A. Mohsin, A. Aali",
    venue: "Preprint",
    links: [
      { label: "paper", url: "https://arxiv.org/abs/2610.19148" },
      { label: "pdf", url: "https://arxiv.org/pdf/2610.19148" },
    ],
  },
  {
    title: "Teaching Agents to Code Reliably",
    authors: "M. A. Mohsin*, M. Kim, K. Ruan, S. Garg, V. Kumar, M. K. Ramanathan",
    venue: "Submitted",
  },
  {
    title: "LoRe-KV: Lookahead Output-Perturbation with Response-Entropy Weighting for KV Cache Eviction",
    authors: "A. Bilal, M. A. Mohsin, M. Umer, D. F. Hougen",
    venue: "ICLR",
    year: "2027",
  },
  {
    title: "Epistemic Uncertainty for Test-Time Discovery",
    authors: "M. A. Mohsin*, K. Riaz*, M. Umer, A. Bilal, J. M. Cioffi, E. Fox",
    venue: "Preprint",
    links: [
      { label: "paper", url: "https://arxiv.org/abs/2605.11328" },
      { label: "pdf", url: "https://arxiv.org/pdf/2605.11328" },
    ],
  },
  {
    title: "S³: Stratified Scaling Search for Test-Time in Diffusion Language Models",
    authors: "A. Bilal*, M. A. Mohsin*, M. Umer, D. F. Hougen",
    venue: "Preprint",
    links: [
      { label: "paper", url: "https://arxiv.org/abs/2604.06260" },
      { label: "pdf", url: "https://arxiv.org/pdf/2604.06260" },
    ],
  },
  {
    title: "What If We Allocate Test-Time Compute Adaptively?",
    authors: "A. Bilal*, M. A. Mohsin*, M. Umer, D. F. Hougen, J. M. Cioffi",
    venue: "ICML",
    year: "2026",
    links: [
      { label: "paper", url: "https://arxiv.org/abs/2602.01070" },
      { label: "pdf", url: "https://arxiv.org/pdf/2602.01070" },
    ],
  },
  // Multi-Agent Systems, Benchmarking, and Causal Discovery
  {
    title: "MatrAIx: Simulating the World with 8.3 Billion Persona Agents",
    authors: "Xiaomin Li, et al., Muhammad Ahmed Mohsin, et al., Dawn Song",
    venue: "Nature",
    status: "invited",
  },
  {
    title: "MicroVerse: An Instrument for Measuring Self-Authored Identity Drift in Long-Horizon Multi-Agent Language-Model Simulations",
    authors: "Sky Ng, et al., Muhammad Ahmed Mohsin, et al., Yuexing Hao",
    venue: "CoLM",
    year: "2026",
  },
  {
    title: "PersonaEval: Persona-Based User Simulation for Evaluating Interactive Applications",
    authors: "Yifan Simon Liu, et al., Muhammad Ahmed Mohsin, et al., Xiaomin Li",
    venue: "CoLM",
    year: "2026",
  },
  {
    title: "When Should Semantic Priors Enter Partially-Identified Causal Discovery?",
    authors: "M. A. Mohsin, A. Bilal, S. B. Ather, Tomasso, Valentin, L. de Costa",
    venue: "AISTATS",
    year: "2027",
  },
  {
    title: "Automated Prompt Optimization Improves Robustness of Medical Benchmarks for LLMs",
    authors: "A. Aali, M. A. Mohsin, V. Bikia, A. Singhvi, S. Bedi, H. Cui, M. A. F. Hernandez, A. Unell, Y. Mai, M. A. Pfeffer, S. Koyejo, R. Daneshjou, E. Alsentzer, C. Potts, A. S. Chaudhari",
    venue: "ML4H",
    year: "2025",
    links: [
      { label: "paper", url: "https://openreview.net/forum?id=PfjLpuLJi0" },
      { label: "pdf", url: "https://openreview.net/pdf?id=PfjLpuLJi0" },
    ],
  },
  {
    title: "On the Fundamental Limits of Large Models at Scale",
    authors: "M. A. Mohsin, M. Umer, A. Bilal, Z. Memon, M. I. Qadir, S. Bhattacharya, H. Rizwan, A. R. Gorle, M. Z. Kazmi, A. Mohsin, A. Subhan, M. U. Rafique, Z. He, P. Mehta, J. Han, M. A. Jamshed, D. F. Hougen, J. M. Cioffi",
    venue: "TMLR",
    year: "2025",
    links: [
      { label: "paper", url: "https://arxiv.org/abs/2511.12869" },
      { label: "pdf", url: "https://arxiv.org/pdf/2511.12869" },
    ],
  },
  // Signal Processing, Wireless, and AI
  {
    title: "Graph Neural Networks for Accelerating Low-Rank SDP Solvers",
    authors: "M. A. Mohsin, M. Umer, A. Bilal, J. M. Cioffi, E. Vitercik",
    venue: "JMLR",
    year: "2026",
  },
  {
    title: "Neural Gaussian Radio Fields for Channel Estimation",
    authors: "M. A. Mohsin*, M. Umer*, A. Bilal, J. M. Cioffi",
    venue: "KDD",
    year: "2026",
    links: [
      { label: "paper", url: "https://arxiv.org/abs/2508.11668" },
      { label: "pdf", url: "https://arxiv.org/pdf/2508.11668" },
    ],
  },
  {
    title: "Continual Learning for Wireless Channel Prediction",
    authors: "M. A. Mohsin, M. Umer, A. Bilal, J. M. Cioffi",
    venue: "ICML",
    year: "2025",
    links: [
      { label: "paper", url: "https://arxiv.org/abs/2506.22471" },
      { label: "pdf", url: "https://arxiv.org/pdf/2506.22471" },
    ],
  },
  {
    title: "Task-Aware Distributed Source Coding for Correlated Audio Signals Using Perceptual Loss",
    authors: "M. A. Mohsin, A. Bilal, S. Bhattacharya, J. M. Cioffi",
    venue: "AAAI",
    year: "2024",
    links: [
      { label: "paper", url: "https://arxiv.org/abs/2501.17879" },
      { label: "pdf", url: "https://arxiv.org/pdf/2501.17879" },
    ],
  },
  {
    title: "PyramidTabNet: Transformer-Based Table Recognition in Image-Based Documents",
    authors: "M. Umer, M. A. Mohsin, A. Ul-Hasan, F. Shafait",
    venue: "ICDAR",
    year: "2023",
    links: [
      {
        label: "paper",
        url: "https://tukl.seecs.nust.edu.pk/members/projects/conference/PyramidTabNet-Transformer-based-Table-Recognition-in-Image-based-Documents.pdf",
      },
      {
        label: "pdf",
        url: "https://tukl.seecs.nust.edu.pk/members/projects/conference/PyramidTabNet-Transformer-based-Table-Recognition-in-Image-based-Documents.pdf",
      },
    ],
  },
];

const INITIAL_COUNT = 8;

function PaperRow({ paper, index }: { paper: Paper; index: number }) {
  const primary = paper.links?.find((l) => l.label === "paper") ?? paper.links?.[0];
  const venue = [paper.venue, paper.year].filter(Boolean).join(" ");

  return (
    <li data-testid={`card-paper-${index}`}>
      <p className="font-medium leading-snug">
        {primary ? (
          <a href={primary.url} target="_blank" rel="noopener noreferrer" className="link">
            {paper.title}
          </a>
        ) : (
          paper.title
        )}
      </p>
      <p className="text-[0.95rem] leading-snug">{paper.authors}</p>
      <p className="meta text-[0.95rem]">
        {venue}
        {paper.status && <> · {paper.status}</>}
        {paper.links && paper.links.length > 1 && (
          <>
            {" "}
            ·{" "}
            {paper.links
              .filter((l) => l !== primary)
              .map((l) => (
                <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer" className="link not-italic">
                  {l.label}
                </a>
              ))}
          </>
        )}
      </p>
    </li>
  );
}

export function ResearchSection() {
  const [expanded, setExpanded] = useState(false);
  const visiblePapers = expanded ? papers : papers.slice(0, INITIAL_COUNT);

  return (
    <Section id="research" title="Publications">
      <ul className="space-y-4">
        {visiblePapers.map((paper, i) => (
          <PaperRow key={i} paper={paper} index={i} />
        ))}
      </ul>

      {papers.length > INITIAL_COUNT && (
        <p className="mt-6 text-[0.95rem]">
          <button onClick={() => setExpanded(!expanded)} className="link italic">
            {expanded ? "Show fewer" : `Show all ${papers.length} publications`}
          </button>
        </p>
      )}
    </Section>
  );
}
