import { Section } from "@/components/Section";

type Experience = {
  org: string;
  /** Small mark shown beside the organisation name. `wide` for wordmark-shaped logos. */
  logo?: { src: string; alt: string; href: string; wide?: boolean };
  dateRange: string;
  advisor?: string;
  summary: string;
  projects: { name: string; bullets: string[] }[];
};

const experiences: Experience[] = [
  {
    org: "MATS Research Fellow",
    logo: { src: "/logos/mats.svg", alt: "MATS", href: "https://www.matsprogram.org/" },
    dateRange: "2026 – Present",
    advisor: "Daniel Kang",
    summary: "Building benchmarks to audit backdoors in coding agents, before deployment and at runtime.",
    projects: [
      {
        name: "Backdoor auditing in coding agents",
        bullets: [
          "A backdoored model behaves normally until it sees a hidden trigger, then does something harmful. I am building a benchmark to test how well auditing tools catch these backdoors in AI agents.",
          "The benchmark covers many kinds of attacks and models, and includes clean models so we can see how often an auditor raises a false alarm. It scores tools both before deployment (is this model backdoored?) and at runtime (is this backdoor firing right now?).",
        ],
      },
    ],
  },
  {
    org: "Amazon AGI",
    logo: { src: "/logos/amazon.svg", alt: "Amazon", href: "https://www.amazon.science/" },
    dateRange: "Jun 2026 – Sep 2026",
    advisor: "Myeongsoo Kim",
    summary: "Improving coding agents through diverse search, training, and learned verification.",
    projects: [
      {
        name: "Teaching agents to code reliably",
        bullets: [
          "Studied what makes a coding agent better at fixing real software bugs when you give it more time to think. The answer: trying many different approaches and many different edits, not asking the model to check its own work.",
          "Trained the model to search this way on its own, which raised its success rate, and then trained a separate checker that learns to tell good fixes from bad ones.",
        ],
      },
    ],
  },
  {
    org: "Stanford Artificial Intelligence Laboratory (SAIL)",
    logo: { src: "/logos/sail.png", alt: "Stanford AI Lab", href: "https://ai.stanford.edu/", wide: true },
    dateRange: "Sep 2025 – Present",
    advisor: "Prof. Emily Fox",
    summary: "Working on adaptive reasoning, preference learning, and teams of evolving agents.",
    projects: [
      {
        name: "Internet of evolving agents",
        bullets: [
          "A system where many AI agents work together, build reputations, form teams, and get better at their jobs over time, without anyone assigning roles by hand.",
        ],
      },
      {
        name: "Thinking longer, but only when it helps",
        bullets: [
          "Methods that let a language model decide how much to think, when to use tools, and when to double-check an answer, so it spends compute only where it matters.",
        ],
      },
      {
        name: "Learning from preferences for math reasoning",
        bullets: [
          "Ways to teach small language models to reason about math from a few human preference judgments, while keeping track of how confident the model should be (ICML 2026, CoLM 2026).",
        ],
      },
    ],
  },
];

export function ExperienceSection() {
  return (
    <Section id="experience" title="Experience">
      <div className="divide-y divide-[var(--c-rule)]">
        {experiences.map((exp, i) => (
          <article
            key={exp.org}
            className="grid gap-3 py-7 first:pt-0 last:pb-0 sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-7"
            data-testid={`row-experience-${i}`}
          >
            <p className="ui-sans text-[14px] leading-relaxed text-[var(--c-muted)] sm:pt-1">
              {exp.dateRange}
            </p>
            <div>
              <div className="flex items-start gap-3">
                <h3 className="min-w-0 flex-1 text-[23px] font-medium leading-tight">{exp.org}</h3>
                {exp.logo && (
                  <a
                    href={exp.logo.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-7 shrink-0 items-center pt-0.5"
                    aria-label={`${exp.logo.alt} website`}
                  >
                    <img
                      src={exp.logo.src}
                      alt={exp.logo.alt}
                      loading="lazy"
                      className={exp.logo.wide ? "h-6 w-auto max-w-[72px] object-contain" : "h-6 w-6 object-contain"}
                    />
                  </a>
                )}
              </div>
              {exp.advisor && (
                <p className="ui-sans mt-1 text-[14px] text-[var(--c-muted)]">With {exp.advisor}</p>
              )}
              <p className="mt-3 text-[18px] leading-relaxed">{exp.summary}</p>
              <details className="mt-3">
                <summary className="ui-sans w-fit cursor-pointer text-[14px] text-[var(--c-link)] underline-offset-4 hover:underline">
                  Research details
                </summary>
                <div className="mt-4 space-y-4 border-l border-[var(--c-rule)] pl-4 text-[17px]">
                  {exp.projects.map((project) => (
                    <div key={project.name}>
                      <h4 className="mb-1 font-semibold">{project.name}</h4>
                      <ul className="list-disc space-y-2 pl-5 marker:text-[var(--c-muted)]">
                        {project.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </details>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
