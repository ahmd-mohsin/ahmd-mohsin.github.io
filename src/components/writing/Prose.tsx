"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * Prose — renders a Markdown string with tailwind-typography, themed to the
 * ivory palette. Client component so react-markdown resolves cleanly.
 */
export function Prose({ content }: { content: string }) {
  return (
    <div
      className="prose max-w-none
        prose-headings:font-sans prose-headings:text-[#282e29] prose-headings:font-semibold
        prose-h2:text-[1.5rem] prose-h2:mt-12 prose-h3:text-[1.2rem]
        prose-p:text-[#282e29] prose-p:leading-[1.6]
        prose-li:text-[#282e29] prose-li:marker:text-[#7b8277]
        prose-strong:text-[#282e29]
        prose-a:text-[#3d644b] prose-a:no-underline hover:prose-a:underline prose-a:underline-offset-4
        prose-code:text-[#4c584f] prose-code:font-mono prose-code:text-[0.85em]
        prose-blockquote:border-l-2 prose-blockquote:border-[#dce1d5] prose-blockquote:text-[#657066] prose-blockquote:not-italic
        prose-hr:border-[#dce1d5]
        prose-img:border prose-img:border-[#dce1d5]"
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
