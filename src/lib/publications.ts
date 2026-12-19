/** Bibliographic text is preserved from the original portfolio. */
export type PaperLink = { label: string; url: string };

type Bibliography = {
  title: string;
  authors: string;
  venue: string;
  year?: string;
  status?: string;
  links?: PaperLink[];
};

type PublicationVisual = {
  id: string;
  image: string;
  fullImage: string;
  imageAlt: string;
  imageLabel: string;
  imageKind: "extracted" | "conceptual";
  imageSource?: string;
  writeup?: string;
};

export type Publication = Bibliography & PublicationVisual;

const bibliography: Bibliography[] = [
  // LLM Alignment, Preference Optimization, and Reasoning
  {
    title: "General Preference Reinforcement Learning",
    authors: "M. Umer*, M. A. Mohsin*, A. Bilal*, E. Fox",
    venue: "ICLR",
    year: "2027",
    links: [
      { label: "paper", url: "https://arxiv.org/abs/2605.18721" },
      { label: "pdf", url: "https://arxiv.org/pdf/2605.18721" },
    ],
  },
  {
    title: "Teaching Agents to Code Reliably",
    authors: "M. A. Mohsin*, M. Kim, K. Ruan, S. Garg, V. Kumar, M. K. Ramanathan",
    venue: "ICLR",
    year: "2027",
    links: [
      { label: "paper", url: "https://arxiv.org/abs/2610.03984" },
      { label: "pdf", url: "https://arxiv.org/pdf/2610.03984" },
    ],
  },
  {
    title: "AgentPersonaBench: Benchmarking Persona-Driven User Simulation",
    authors: "Jintao Huang, et al., Muhammad Ahmed Mohsin, et al., Yuexing Hao",
    venue: "AAAI Social Simulations",
    links: [
      { label: "paper", url: "https://arxiv.org/abs/2610.04379" },
      { label: "pdf", url: "https://arxiv.org/pdf/2610.04379" },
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

// Extraction coordinates and conceptual bases live in scripts/publications/sources.json.
const visuals: PublicationVisual[] = [
  {
    "id": "gprl",
    "image": "/publications/gprl-thumb.webp",
    "fullImage": "/publications/gprl.webp",
    "imageAlt": "GPRL pipeline from policy samples through multidimensional preferences to a drift-monitored policy update.",
    "imageLabel": "Figure 2 · p. 4",
    "imageKind": "extracted",
    "imageSource": "https://arxiv.org/pdf/2605.18721v3",
    "writeup": "/papers/gprl/"
  },
  {
    "id": "reliable-code",
    "image": "/publications/reliable-code.svg",
    "fullImage": "/publications/reliable-code.svg",
    "imageAlt": "Concept illustration of a code-writing agent checking and revising a program.",
    "imageLabel": "Concept illustration",
    "imageKind": "conceptual",
    "writeup": "/teaching-agents/"
  },
  {
    "id": "agentpersonabench",
    "image": "/publications/agentpersonabench.svg",
    "fullImage": "/publications/agentpersonabench.svg",
    "imageAlt": "Concept illustration of a persona card steering a simulated user agent whose actions are checked against the persona.",
    "imageLabel": "Concept illustration",
    "imageKind": "conceptual"
  },
  {
    "id": "cu-dpo",
    "image": "/publications/cu-dpo-thumb.webp",
    "fullImage": "/publications/cu-dpo.webp",
    "imageAlt": "CU-DPO overview: strategy sampling, continuous utility scoring, refinement, pair construction, and two-phase optimization.",
    "imageLabel": "Figure 1 · p. 2",
    "imageKind": "extracted",
    "imageSource": "https://arxiv.org/pdf/2602.00931v3",
    "writeup": "/papers/cu-dpo"
  },
  {
    "id": "active-alignment",
    "image": "/publications/active-alignment.svg",
    "fullImage": "/publications/active-alignment.svg",
    "imageAlt": "Concept illustration of preference comparisons feeding an updated belief.",
    "imageLabel": "Concept illustration",
    "imageKind": "conceptual"
  },
  {
    "id": "sycophancy",
    "image": "/publications/sycophancy-thumb.webp",
    "fullImage": "/publications/sycophancy.webp",
    "imageAlt": "Three panels from the paper showing semantic drift under pressure before and after training, with the associated divergence distribution.",
    "imageLabel": "Figure 1 · p. 2",
    "imageKind": "extracted",
    "imageSource": "https://arxiv.org/pdf/2604.05279v1"
  },
  {
    "id": "coverage",
    "image": "/publications/coverage.svg",
    "fullImage": "/publications/coverage.svg",
    "imageAlt": "Concept illustration of a support floor preserving several branching reasoning paths.",
    "imageLabel": "Concept illustration",
    "imageKind": "conceptual",
    "writeup": "/writing/coverage-preservation-rlvr"
  },
  {
    "id": "plvr",
    "image": "/publications/plvr-thumb.webp",
    "fullImage": "/publications/plvr.webp",
    "imageAlt": "PLVR figure showing teacher traces, verified primitives, a reference process, and program search.",
    "imageLabel": "Figure 1 · p. 2",
    "imageKind": "extracted",
    "imageSource": "https://arxiv.org/pdf/2610.19148v3",
    "writeup": "/papers/plvr"
  },
  {
    "id": "lore-kv",
    "image": "/publications/lore-kv.svg",
    "fullImage": "/publications/lore-kv.svg",
    "imageAlt": "Concept illustration of a token cache, a lookahead branch, and selected retained entries.",
    "imageLabel": "Concept illustration",
    "imageKind": "conceptual"
  },
  {
    "id": "uncertainty",
    "image": "/publications/uncertainty-thumb.webp",
    "fullImage": "/publications/uncertainty.webp",
    "imageAlt": "UG-TTT paper figure showing the training objective and reported algorithmic diversity across discovery tasks.",
    "imageLabel": "Figure 1 · p. 2",
    "imageKind": "extracted",
    "imageSource": "https://arxiv.org/pdf/2605.11328v1"
  },
  {
    "id": "s3",
    "image": "/publications/s3-thumb.webp",
    "fullImage": "/publications/s3.webp",
    "imageAlt": "S³ algorithm diagram: expand diffusion trajectories, score with a verifier, and resample selected particles.",
    "imageLabel": "Figure 2 · p. 4",
    "imageKind": "extracted",
    "imageSource": "https://arxiv.org/pdf/2604.06260v1"
  },
  {
    "id": "adaptive-compute",
    "image": "/publications/adaptive-compute-thumb.webp",
    "fullImage": "/publications/adaptive-compute.webp",
    "imageAlt": "Adaptive reasoning agent architecture with planning, tool selection, compute selection, and process-reward verification.",
    "imageLabel": "Figure 1 · p. 3",
    "imageKind": "extracted",
    "imageSource": "https://arxiv.org/pdf/2602.01070v5"
  },
  {
    "id": "matraix",
    "image": "/publications/matraix.svg",
    "fullImage": "/publications/matraix.svg",
    "imageAlt": "Concept illustration of diverse persona agents connected through a simulated world.",
    "imageLabel": "Concept illustration",
    "imageKind": "conceptual"
  },
  {
    "id": "microverse",
    "image": "/publications/microverse.svg",
    "fullImage": "/publications/microverse.svg",
    "imageAlt": "Concept illustration of agent identity recorded across three moments in a simulation.",
    "imageLabel": "Concept illustration",
    "imageKind": "conceptual"
  },
  {
    "id": "personaeval",
    "image": "/publications/personaeval.svg",
    "fullImage": "/publications/personaeval.svg",
    "imageAlt": "Concept illustration of three personas evaluating one interactive application.",
    "imageLabel": "Concept illustration",
    "imageKind": "conceptual"
  },
  {
    "id": "causal-priors",
    "image": "/publications/causal-priors.svg",
    "fullImage": "/publications/causal-priors.svg",
    "imageAlt": "Concept illustration of an ambiguous causal graph receiving semantic information.",
    "imageLabel": "Concept illustration",
    "imageKind": "conceptual"
  },
  {
    "id": "medical-prompts",
    "image": "/publications/medical-prompts.svg",
    "fullImage": "/publications/medical-prompts.svg",
    "imageAlt": "Concept illustration of prompt variations tested against a shared medical benchmark.",
    "imageLabel": "Concept illustration",
    "imageKind": "conceptual",
    "imageSource": "https://openreview.net/forum?id=PfjLpuLJi0"
  },
  {
    "id": "limits",
    "image": "/publications/limits-thumb.webp",
    "fullImage": "/publications/limits.webp",
    "imageAlt": "Five fronts of model reliability from the paper: long context, reasoning, hallucination, retrieval, and multimodality.",
    "imageLabel": "Figure 1 · p. 2",
    "imageKind": "extracted",
    "imageSource": "https://arxiv.org/pdf/2511.12869v2"
  },
  {
    "id": "gnn-sdp",
    "image": "/publications/gnn-sdp.svg",
    "fullImage": "/publications/gnn-sdp.svg",
    "imageAlt": "Concept illustration of a graph neural network and a low-rank matrix factorization.",
    "imageLabel": "Concept illustration",
    "imageKind": "conceptual"
  },
  {
    "id": "ngrf",
    "image": "/publications/ngrf-thumb.webp",
    "fullImage": "/publications/ngrf.webp",
    "imageAlt": "Neural Gaussian radio fields overview showing a 3D radio environment, neural attributes, and channel aggregation.",
    "imageLabel": "Figure 1 · p. 1",
    "imageKind": "extracted",
    "imageSource": "https://arxiv.org/pdf/2508.11668v3"
  },
  {
    "id": "continual-wireless",
    "image": "/publications/continual-wireless-thumb.webp",
    "fullImage": "/publications/continual-wireless.webp",
    "imageAlt": "The paper’s three continual-learning approaches for wireless channel prediction: replay, regularization, and learning without forgetting.",
    "imageLabel": "Figure 1 · p. 3",
    "imageKind": "extracted",
    "imageSource": "https://arxiv.org/pdf/2506.22471v1"
  },
  {
    "id": "audio",
    "image": "/publications/audio-thumb.webp",
    "fullImage": "/publications/audio.webp",
    "imageAlt": "Distributed speech coding pipeline from audio preprocessing through source coding and perceptual loss.",
    "imageLabel": "Figure 1 · p. 2",
    "imageKind": "extracted",
    "imageSource": "https://arxiv.org/pdf/2501.17879v1"
  },
  {
    "id": "pyramidtabnet",
    "image": "/publications/pyramidtabnet.svg",
    "fullImage": "/publications/pyramidtabnet.svg",
    "imageAlt": "Concept illustration of a document table, a feature pyramid, and recovered table cells.",
    "imageLabel": "Concept illustration",
    "imageKind": "conceptual",
    "imageSource": "https://tukl.seecs.nust.edu.pk/members/projects/conference/PyramidTabNet-Transformer-based-Table-Recognition-in-Image-based-Documents.pdf"
  }
];

export const publications: Publication[] = bibliography.map((paper, index) => ({
  ...paper,
  ...visuals[index],
}));

export const selectedPublicationIds = ["gprl", "reliable-code", "plvr", "cu-dpo", "adaptive-compute"];
