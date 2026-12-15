"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize2, X } from "lucide-react";
import { Section } from "@/components/Section";
import { publications, selectedPublicationIds, type Publication } from "@/lib/publications";

const selected = selectedPublicationIds.map((id) => publications.find((paper) => paper.id === id)!);
const remaining = publications.filter((paper) => !selectedPublicationIds.includes(paper.id));
const allPapers = [...selected, ...remaining];
const metadataFont = { fontFamily: "var(--font-ui, ui-sans-serif, system-ui, sans-serif)" };

function Authors({ value }: { value: string }) {
  return value.split(/(M\. A\. Mohsin\*?|Muhammad Ahmed Mohsin)/g).map((part, index) =>
    /^(M\. A\. Mohsin|Muhammad Ahmed Mohsin)/.test(part) ? (
      <strong key={index} className="font-semibold text-[#36443a]">{part}</strong>
    ) : part
  );
}

function PaperRow({ paper, onOpen }: { paper: Publication; onOpen: (paper: Publication) => void }) {
  const primary = paper.links?.find((link) => link.label === "paper") ?? paper.links?.[0];
  const titleUrl = paper.writeup || primary?.url;
  const externalTitle = titleUrl?.startsWith("http");

  return (
    <li data-testid={`card-paper-${publications.indexOf(paper)}`} className="group grid grid-cols-1 gap-4 border-b border-[#dce1d5] py-7 first:pt-1 last:border-b-0 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-7">
      <button
        type="button"
        onClick={() => onOpen(paper)}
        className="group/figure relative w-full max-w-[280px] self-start text-left sm:max-w-none"
        aria-label={`Enlarge ${paper.imageKind === "extracted" ? "paper figure" : "concept illustration"} for ${paper.title}`}
      >
        <span className="relative block overflow-hidden rounded-[5px] border border-[#dce1d5] bg-white transition-colors group-hover/figure:border-[#799176]">
          <img src={paper.image} alt={paper.imageAlt} width={600} height={400} loading="lazy" decoding="async" className="aspect-[3/2] w-full object-contain transition-transform duration-300 motion-safe:group-hover/figure:scale-[1.035]" />
          <span className="absolute bottom-1.5 right-1.5 rounded-[3px] border border-[#dce1d5] bg-[#fffdf8]/95 p-1.5 text-[#3d644b] opacity-0 transition-opacity group-hover/figure:opacity-100 group-focus-visible/figure:opacity-100" aria-hidden="true"><Maximize2 size={12} /></span>
        </span>
        <span style={metadataFont} className="mt-2 block text-[12px] leading-normal tracking-[0.025em] text-[#657066]">{paper.imageLabel}</span>
      </button>
      <div className="min-w-0">
        <div style={metadataFont} className="mb-1.5 flex flex-wrap items-center gap-x-2 text-[14px] font-medium uppercase leading-relaxed tracking-[0.075em] text-[#3d644b]">
          <span>{paper.venue}{paper.year ? ` ${paper.year}` : ""}</span>
          {paper.status && <span className="text-[#657066]">· {paper.status}</span>}
        </div>
        <h3 className="text-[1.25rem] font-medium leading-[1.2] text-[#282e29] sm:text-[1.3rem]">
          {titleUrl ? (
            <a href={titleUrl} {...(externalTitle ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="decoration-[#9eaf95] underline-offset-4 transition-colors hover:text-[#3d644b] hover:underline">{paper.title}</a>
          ) : paper.title}
        </h3>
        <p className="mt-2 text-[0.95rem] leading-[1.4] text-[#657066]"><Authors value={paper.authors} /></p>
        {(paper.links?.length || paper.writeup) && (
          <div style={metadataFont} className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] font-medium leading-normal text-[#3d644b]">
            {paper.writeup && <a href={paper.writeup} className="inline-flex min-h-[32px] items-center underline-offset-4 hover:underline">Write-up</a>}
            {paper.links?.map((link) => <a key={link.label} href={link.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[32px] items-center underline-offset-4 hover:underline">{link.label === "pdf" ? "PDF" : link.label.charAt(0).toUpperCase() + link.label.slice(1)}</a>)}
          </div>
        )}
      </div>
    </li>
  );
}

export function ResearchSection() {
  const [expanded, setExpanded] = useState(false);
  const [activePaper, setActivePaper] = useState<Publication | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (activePaper && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [activePaper]);

  const closeFigure = () => {
    dialog.current?.close();
    setActivePaper(null);
  };

  return (
    <Section id="research" title="Publications">
      <div style={metadataFont} className="-mt-1 mb-6 flex flex-wrap items-baseline justify-between gap-2 text-[14px] leading-normal text-[#657066]">
        <p>{expanded ? "All publications & ongoing work" : "A selection of recent work"}</p>
        <span className="tabular-nums">{expanded ? publications.length : selected.length} / {publications.length}</span>
      </div>
      <ul id="publication-list">
        {(expanded ? allPapers : selected).map((paper) => <PaperRow key={paper.id} paper={paper} onOpen={setActivePaper} />)}
      </ul>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-4 border-t border-[#dce1d5] pt-5">
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls="publication-list"
          onClick={() => {
            setExpanded(!expanded);
            if (expanded) document.getElementById("research")?.scrollIntoView({ block: "start" });
          }}
          style={metadataFont}
          className="inline-flex min-h-[44px] items-center gap-3 rounded-[4px] border border-[#cbd5c3] px-4 py-2 text-[14px] font-medium text-[#3d644b] transition-colors hover:border-[#3d644b] hover:bg-[#edf1e7]"
        >
          {expanded ? "Back to selected work" : `View all ${publications.length} publications`}
        </button>
        <span style={metadataFont} className="text-[12px] text-[#657066]">* Equal contribution</span>
      </div>
      <dialog
        ref={dialog}
        onClose={() => setActivePaper(null)}
        onClick={(event) => { if (event.target === event.currentTarget) closeFigure(); }}
        aria-labelledby="publication-figure-title"
        className="m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-[1000px] overflow-y-auto rounded-[8px] border border-[#dce1d5] bg-[#fffdf8] p-0 text-[#282e29] shadow-xl backdrop:bg-[#18231b]/65"
      >
        {activePaper && (
          <div className="p-5 sm:p-8">
            <div className="flex items-start justify-between gap-5">
              <div>
                <p style={metadataFont} className="mb-2 text-[14px] uppercase tracking-[0.08em] text-[#657066]">{activePaper.imageLabel}</p>
                <h3 id="publication-figure-title" className="max-w-[750px] text-[1.4rem] font-medium leading-snug sm:text-[1.7rem]">{activePaper.title}</h3>
              </div>
              <button type="button" onClick={closeFigure} autoFocus aria-label="Close figure" className="shrink-0 rounded-[4px] border border-[#dce1d5] p-2 text-[#3d644b] hover:bg-[#edf1e7]"><X size={20} /></button>
            </div>
            <img src={activePaper.fullImage} alt={activePaper.imageAlt} className="mx-auto my-6 max-h-[60dvh] w-full object-contain" />
            <div style={metadataFont} className="flex flex-wrap items-baseline justify-between gap-3 border-t border-[#dce1d5] pt-4 text-[12px] leading-relaxed text-[#657066]">
              <p>{activePaper.imageKind === "extracted" ? "Extracted from the paper. Original figure colors and content preserved." : "A conceptual illustration of the research topic; not an experimental result."}</p>
              {activePaper.imageSource && <a href={activePaper.imageSource} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#3d644b] underline underline-offset-4">View source</a>}
            </div>
          </div>
        )}
      </dialog>
    </Section>
  );
}
