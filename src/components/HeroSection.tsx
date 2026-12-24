import { Sprite, sprites } from "@/components/Sprite";
import { HooverScene } from "@/components/pixel/HooverScene";

const links = [
  { href: "mailto:muahmed@stanford.edu", label: "Email" },
  { href: "https://scholar.google.co.uk/citations?user=ccxOv_QAAAAJ&hl=en", label: "Scholar", external: true },
  { href: "https://github.com/ahmd-mohsin", label: "GitHub", external: true },
  { href: "https://dblp.org/pid/354/9627.html", label: "DBLP", external: true },
  { href: "https://twitter.com/ahmedmohsin7338", label: "X", external: true },
  { href: "https://alexein.ai/", label: "alexein.ai", external: true },
];

export function HeroSection() {
  return (
    <section id="about" aria-labelledby="name" className="scroll-mt-8">
      <div className="hero-scene">
        <HooverScene className="hero-scene-art" towerAt={0.7} />
        <div className="portfolio-shell hero-scene-inner">
          <header className="hero-card">
            <p className="section-kicker">CS PhD student · Stanford NLP</p>
            <h1 id="name" className="hero-name">Muhammad Ahmed<br className="hidden sm:block" /> Mohsin</h1>
            <p className="hero-description">I work on post-training language models to reason, adapt, and act reliably.</p>
          </header>
        </div>
      </div>
      <div className="hero-below">
        <div className="hero-bio">
          <p>
            I’m co-advised by <a href="https://statistics.stanford.edu/people/emily-b-fox" target="_blank" rel="noopener noreferrer" className="link">Emily Fox</a> and <a href="https://cioffi-group.stanford.edu/" target="_blank" rel="noopener noreferrer" className="link">John M. Cioffi</a>.
            My research spans preference optimization, reinforcement learning, and the security of coding agents. Lately, I’m interested in building RL environments and evaluations at scale.
          </p>
          <p className="mt-3 text-[var(--c-muted)]">
            MATS Research Fellow, previously a research scientist intern at Amazon AGI, and a core team member of MatrAIx AI working on personal agent evaluations.
          </p>
        </div>
        <div className="hero-illustration">
          <Sprite sheet={sprites.typingCoding} width={220} label="Pixel art of Ahmed coding at his workspace with multiple screens" className="mx-auto" />
          <p className="text-label mt-3 text-[var(--c-muted)]">Stanford, California</p>
        </div>
      </div>
      <ul className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-6 text-label" aria-label="Find me online">
        {links.map((link) => (
          <li key={link.label}>
            <a href={link.href} target={link.external ? "_blank" : undefined} rel={link.external ? "noopener noreferrer" : undefined} className={`link inline-flex min-h-[40px] items-center ${link.label === "Email" ? "font-semibold" : ""}`}>{link.label}</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
