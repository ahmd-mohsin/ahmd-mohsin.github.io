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
        prose-headings:font-sans prose-headings:text-[#333333] prose-headings:font-semibold
        prose-h2:text-[1.5rem] prose-h2:mt-12 prose-h3:text-[1.2rem]
        prose-p:text-[#333333] prose-p:leading-[1.6]
        prose-li:text-[#333333] prose-li:marker:text-[#8a8378]
        prose-strong:text-[#333333]
        prose-a:text-[#0056b3] prose-a:no-underline hover:prose-a:underline prose-a:underline-offset-4
        prose-code:text-[#555555] prose-code:font-mono prose-code:text-[0.85em]
        prose-blockquote:border-l-2 prose-blockquote:border-[#D4CBBB] prose-blockquote:text-[#666666] prose-blockquote:not-italic
        prose-hr:border-[#D4CBBB]
        prose-img:border prose-img:border-[#D4CBBB]"
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
