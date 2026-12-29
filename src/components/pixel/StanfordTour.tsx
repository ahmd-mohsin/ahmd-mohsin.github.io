"use client";

import { useEffect, useRef, useState } from "react";
import { HooverScene } from "./HooverScene";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { Tour } from "./tour/engine";

// ?tour=SHOT:SECONDS previews a paused frame.
export function StanfordTour({ className = "" }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fade = useRef<HTMLDivElement>(null);
  const player = useRef<Tour | null>(null);
  const [label, setLabel] = useState<string>();
  const [paused, setPaused] = useState(true);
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
    const still = q ? { shot: +q.split(":")[0] || 0, t: +(q.split(":")[1] ?? 2) } : reduce ? { shot: 4, t: 3.5 } : undefined;

    import("./tour/engine").then(({ createTour }) => {
      if (disposed) return;
      try {
        tour = createTour(el, {
          still,
          onLabel: setLabel,
          onFade: (a) => { if (fade.current) fade.current.style.opacity = String(a); },
        });
      } catch {
        setFailed(true);
        return;
      }
      box.dataset.ready = "1";
      player.current = tour;
      const play = !!q && !reduce && new URLSearchParams(window.location.search).has("play");
      setPaused(play ? tour.toggle() : !!still);
      io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; onVis(); }, { threshold: 0.01 });
      io.observe(box);
      ro = new ResizeObserver(() => tour?.resize());
      ro.observe(box);
      document.addEventListener("visibilitychange", onVis);
    }).catch(() => { if (!disposed) setFailed(true); });

    return () => {
      disposed = true;
      io?.disconnect();
      ro?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      player.current = null;
      tour?.dispose();
    };
  }, []);

  if (failed) return <HooverScene className={className} towerAt={0.7} />;
  return (
    <div ref={wrap} className={`tour ${className}`} role="group" aria-label="Animated tour of Stanford, PhD life and San Francisco">
      <canvas ref={canvas} className="tour-canvas" aria-hidden="true" />
      <div ref={fade} className="tour-fade" />
      <div className="tour-vignette" />
      {label !== undefined && <div className="tour-controls">
        {label && <span>{label}</span>}
        <button aria-label="Previous scene" onClick={() => player.current?.step(-1)}><ChevronLeft /></button>
        <button aria-label={paused ? "Play tour" : "Pause tour"} onClick={() => setPaused(player.current?.toggle() ?? true)}>
          {paused ? <Play /> : <Pause />}
        </button>
        <button aria-label="Next scene" onClick={() => player.current?.step(1)}><ChevronRight /></button>
      </div>}
    </div>
  );
}
