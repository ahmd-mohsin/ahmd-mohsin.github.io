"use client";

import { useEffect, useRef, useState } from "react";
import { HooverScene } from "./HooverScene";

/*
 * Low-poly 3D tour of Stanford for the homepage hero: White Plaza, Palm Drive, the Main Quad arcade,
 * Hoover Tower at sunset, Memorial Church at night and the Dish at sunset. Three.js loads only on the
 * client, after the page is interactive. Under prefers-reduced-motion it draws one still frame.
 * For previews, ?tour=SHOT:SECONDS freezes one frame.
 */

export function StanfordTour({ className = "" }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fade = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = canvas.current, box = wrap.current;
    if (!el || !box) return;
    let disposed = false;
    let tour: import("./tour/engine").Tour | null = null;
    let io: IntersectionObserver | null = null;
    let ro: ResizeObserver | null = null;
    const onVis = () => tour?.setVisible(!document.hidden && inView);
    let inView = true;
    const q = new URLSearchParams(window.location.search).get("tour");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const still = q ? { shot: +q.split(":")[0] || 0, t: +(q.split(":")[1] ?? 2) } : reduce ? { shot: 3, t: 3.5 } : undefined;

    import("./tour/engine").then(({ createTour }) => {
      if (disposed) return;
      try {
        tour = createTour(el, {
          still,
          onLabel: (s) => { if (label.current) label.current.textContent = s; },
          onFade: (a) => { if (fade.current) fade.current.style.opacity = String(a); },
        });
      } catch {
        setFailed(true);
        return;
      }
      box.dataset.ready = "1";
      (window as unknown as { __tour?: unknown }).__tour = tour;
      io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; onVis(); }, { threshold: 0.01 });
      io.observe(box);
      ro = new ResizeObserver(() => tour?.resize());
      ro.observe(box);
      document.addEventListener("visibilitychange", onVis);
    });

    return () => {
      disposed = true;
      io?.disconnect();
      ro?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      tour?.dispose();
    };
  }, []);

  if (failed) return <HooverScene className={className} towerAt={0.7} />;
  return (
    <div ref={wrap} className={`tour ${className}`} role="img" aria-label="Low-poly 3D tour of Stanford: White Plaza fountain, cyclists on Palm Drive, the Main Quad arcade, Hoover Tower at sunset, Memorial Church at night and the Dish at sunset">
      <canvas ref={canvas} className="tour-canvas" />
      <div ref={fade} className="tour-fade" />
      <div className="tour-vignette" />
      <span ref={label} className="tour-label" aria-hidden="true" />
    </div>
  );
}
