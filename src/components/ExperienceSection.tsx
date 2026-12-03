import { Section } from "@/components/Section";
import { Sprite, sprites } from "@/components/Sprite";

type Experience = {
  org: string;
  /** Small mark shown beside the organisation name. `wide` for wordmark-shaped logos. */
  logo?: { src: string; alt: string; href: string; wide?: boolean };
  dateRange: string;
  advisor?: string;
  projects: { name: string; bullets: string[] }[];
};

const experiences: Experience[] = [
  {
    org: "MATS Research Fellow",
    logo: { src: "/logos/mats.svg", alt: "MATS", href: "https://www.matsprogram.org/" },
    dateRange: "2026 – Present",
    advisor: "Daniel Kang",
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
      {/* Small coding figure beside the first entry; the text wraps around it. */}
      <Sprite
        sheet={sprites.typingCoding}
        width={150}
        label="Pixel-art animation of me typing with code on screen"
        className="float-right ml-5 mb-2 -mt-12"
      />
      <div className="space-y-8">
        {experiences.map((exp, i) => (
          <div key={i} data-testid={`row-experience-${i}`}>
            <h3 className="flex items-center gap-2.5 text-[1.1rem] font-semibold leading-snug">
              {exp.logo && (
                <a
                  href={exp.logo.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 inline-flex"
                  aria-label={exp.logo.alt}
                >
                  <img
                    src={exp.logo.src}
                    alt={exp.logo.alt}
                    className={exp.logo.wide ? "h-7 w-auto" : "h-5 w-5 object-contain"}
                  />
                </a>
              )}
              <span>{exp.org}</span>
            </h3>
            <p className="meta text-[0.95rem] mb-3">
              {exp.dateRange}
              {exp.advisor && <> · with {exp.advisor}</>}
            </p>

            <div className="space-y-4">
              {exp.projects.map((project, j) => (
                <div key={j}>
                  <p className="font-medium mb-1">{project.name}</p>
                  <ul className="space-y-1.5 pl-5 list-disc marker:text-[#8a8378]">
                    {project.bullets.map((bullet, k) => (
                      <li key={k}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
