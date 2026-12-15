"use client";

import { useState } from "react";

export function Footer() {
  const [greeting, setGreeting] = useState(false);
  const [waving, setWaving] = useState(false);
  return (
    <footer className="mt-12 flex items-end justify-between gap-4 border-t border-[var(--c-rule)] pt-6">
      <div className="pb-3 text-label text-[var(--c-muted)]">
        <p>© 2021 – {new Date().getFullYear()} Muhammad Ahmed Mohsin</p>
        <a href="#about" className="link mt-2 inline-flex min-h-[36px] items-center">Back to the top</a>
      </div>
      <div className="shrink-0 text-center">
        <button
          type="button"
          className={`pepe-button ${waving ? "pepe-wave" : ""}`}
          aria-label="Say hello to Pepe"
          onClick={() => { setGreeting(true); setWaving(true); }}
          onAnimationEnd={() => setWaving(false)}
        >
          <img src="/illustrations/pepe-laptop.webp" width={126} height={84} alt="Pepe the frog at his laptop" loading="lazy" />
        </button>
        <p aria-live="polite" className="text-label min-h-[22px] text-[var(--c-muted)]">{greeting ? "Pepe says hi." : "A little company."}</p>
      </div>
    </footer>
  );
}
