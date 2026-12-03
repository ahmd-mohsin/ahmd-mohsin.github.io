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
    <Section id="travels" title="Conference Travels">
      <figure>
        <div className="aspect-[4/3] bg-[#F7F1E6] border border-[#D4CBBB]">
          <img src={t.image} alt={t.event} className="w-full h-full object-contain" />
        </div>
        <figcaption className="mt-3 text-center text-[0.95rem]">
          <span className="font-medium">{t.event}</span>
          <span className="meta">, {t.location}</span>
          <br />
          <span className="meta">{t.caption}</span>
        </figcaption>
      </figure>

      <p className="mt-3 text-center text-[0.95rem]">
        <button onClick={prev} className="link" aria-label="Previous">
          ← previous
        </button>
        <span className="meta mx-3">
          {current + 1} of {travels.length}
        </span>
        <button onClick={next} className="link" aria-label="Next">
          next →
        </button>
      </p>
    </Section>
  );
}
