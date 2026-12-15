import { Section } from "@/components/Section";
import { useState } from "react";

const travels = [
  { image: "/ICASSP.jpeg", event: "IEEE ICASSP 2026", location: "Barcelona, Spain", caption: "Presenting work on diffusion models and non-stationary channel estimation" },
  { image: "/ieeeglobecom2024_1.jpeg", event: "IEEE Globecom 2024", location: "Cape Town, South Africa", caption: "Presenting research on AI-driven wireless networks" },
  { image: "/ieeeglobecom2024_2.jpeg", event: "IEEE Globecom 2024", location: "Cape Town, South Africa", caption: "Presenting research on AI-driven wireless networks" },
  { image: "/ieeeicc2025_1.jpeg", event: "IEEE ICC 2025", location: "Montreal, Canada", caption: "Best Workshop Paper Award for RAG-optimized wireless perception" },
  { image: "/ieeeicc2025_2.jpeg", event: "IEEE ICC 2025", location: "Montreal, Canada", caption: "Best Workshop Paper Award for RAG-optimized wireless perception" },
];

export function ConferenceTravelsSection() {
  const [current, setCurrent] = useState(0);
  const prev = () => setCurrent((c) => (c === 0 ? travels.length - 1 : c - 1));
  const next = () => setCurrent((c) => (c === travels.length - 1 ? 0 : c + 1));
  const t = travels[current];

  return (
    <Section id="travels" title="Notes from the road">
      <figure className="grid overflow-hidden rounded-sm border border-[var(--c-rule)] bg-[var(--c-surface)] md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="flex h-[280px] items-center justify-center border-b border-[var(--c-rule)] bg-[var(--c-bg)] p-3 sm:h-[340px] md:border-b-0 md:border-r">
          <img
            src={t.image}
            alt={`Conference photograph from ${t.event} in ${t.location}`}
            className="h-full w-full object-contain"
            loading="lazy"
            decoding="async"
          />
        </div>
        <figcaption className="flex flex-col p-5 sm:p-6">
          <div aria-live="polite" aria-atomic="true">
            <p className="ui-sans mb-5 text-[14px] text-[var(--c-muted)]">Conference journal · {current + 1} / {travels.length}</p>
            <h3 className="text-[25px] font-medium leading-tight">{t.event}</h3>
            <p className="ui-sans mt-2 text-[14px] text-[var(--c-muted)]">{t.location}</p>
            <p className="mt-4 text-[18px] leading-relaxed">{t.caption}.</p>
          </div>
          <div className="mt-auto pt-6">
            <div className="flex items-center gap-1" role="group" aria-label="Choose a conference photograph">
              {travels.map((travel, index) => (
                <button
                  key={travel.image}
                  type="button"
                  onClick={() => setCurrent(index)}
                  aria-label={`Photograph ${index + 1}: ${travel.event}, ${travel.location}`}
                  aria-pressed={current === index}
                  className="flex h-7 w-7 items-center justify-center rounded-full"
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${current === index ? "bg-[var(--c-link)]" : "bg-[var(--c-rule)]"}`} />
                </button>
              ))}
            </div>
            <div className="ui-sans mt-3 flex items-center justify-between border-t border-[var(--c-rule)] pt-3 text-[14px]">
              <button type="button" onClick={prev} className="link" aria-label="Previous conference photograph">Previous</button>
              <button type="button" onClick={next} className="link" aria-label="Next conference photograph">Next</button>
            </div>
          </div>
        </figcaption>
      </figure>
    </Section>
  );
}
