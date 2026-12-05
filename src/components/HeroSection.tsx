import { Sprite, sprites } from "@/components/Sprite";

const links = [
  { href: "mailto:muahmed@stanford.edu", label: "Email" },
  { href: "https://scholar.google.co.uk/citations?user=ccxOv_QAAAAJ&hl=en", label: "Google Scholar", external: true },
  { href: "https://dblp.org/pid/354/9627.html", label: "DBLP", external: true },
  { href: "https://github.com/ahmd-mohsin", label: "GitHub", external: true },
  { href: "https://twitter.com/ahmedmohsin7338", label: "X", external: true },
  { href: "https://alexein.ai/", label: "alexein.ai", external: true },
];

export function HeroSection() {
  return (
    <section id="about" className="scroll-mt-8">
      <header className="text-center">
        {/* Pixel-art me, working at the laptop with a coffee. */}
        <Sprite
          sheet={sprites.keySpin}
          width={296}
          label="Pixel-art animation of Muhammad Ahmed Mohsin typing at a laptop and drinking coffee"
          className="mx-auto mb-4"
        />
        <h1 className="text-[2rem] sm:text-[2.5rem] font-medium leading-[1.2] mb-2">
          Muhammad Ahmed Mohsin
        </h1>
        <p className="meta text-[1.05rem] mb-5">
          Alignment and Post-Training @ Stanford University
        </p>

        <ul className="inline-flex flex-wrap justify-center gap-x-4 gap-y-1 text-[0.95rem]">
          {links.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                target={l.external ? "_blank" : undefined}
                rel={l.external ? "noopener noreferrer" : undefined}
                className="link"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </header>

      <div className="mt-10 space-y-4">
        <p>
          I am a CS PhD student at Stanford NLP, co-advised by{" "}
          <a href="https://statistics.stanford.edu/people/emily-b-fox" target="_blank" rel="noopener noreferrer" className="link">
            Emily Fox
          </a>{" "}
          and{" "}
          <a href="https://cioffi-group.stanford.edu/" target="_blank" rel="noopener noreferrer" className="link">
            John M. Cioffi
          </a>
          . I work on post-training language models. Within post-training, I have worked on
          open-ended alignment optimization for language models and on security and post-training
          for coding agents. I am currently interested in building RL environments and evals at
          scale.
        </p>
        <p>
          Outside Stanford, I have been a research scientist intern at Amazon AGI. I am currently a
          MATS Research Fellow working on the alignment and security of coding agents, and a core
          team member of MatrAIx AI, working on personal agent evals.
        </p>
        <p>
          Outside research, my new hobby is running and the gym.{" "}
          <a href="/body" className="link">
            Track me here
          </a>
          .
        </p>
      </div>
    </section>
  );
}
