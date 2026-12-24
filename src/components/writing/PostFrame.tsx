import { ReactNode } from "react";
import type { Post } from "@/lib/writing";
import { RolloutField } from "@/components/writing/RolloutField";

export function PostFrame({ post, children }: { post: Post; children: ReactNode }) {
  return (
    <article className="column pb-20">
      <nav className="site-nav" aria-label="Page navigation">
        <a href="/" className="page-home-link"><span className="nav-mark">am.</span> Muhammad Ahmed Mohsin</a>
      </nav>
      <header className="article-header">
        <p className="section-kicker mb-4">{post.kind === "paper" ? "Research notes" : "Essay"}</p>
        <h1 className="text-[2.1rem] sm:text-[2.65rem] font-normal leading-[1.12] mb-5">{post.title}</h1>
        <p className="text-[1.05rem] my-1">{post.authors ?? "Muhammad Ahmed Mohsin"}</p>
        <p className="text-label text-[var(--c-muted)] mt-3">
          {post.date}{post.readingTime && <> · {post.readingTime}</>}
        </p>
        {post.kind === "paper" && (post.venue || post.external) && (
          <p className="text-label text-[var(--c-muted)] mt-2">
            {post.venue}
            {post.external && <>{post.venue && " · "}<a href={post.external} target="_blank" rel="noopener noreferrer" className="link">Read the paper</a></>}
          </p>
        )}
        <RolloutField seed={post.slug} />
      </header>
      <hr className="rule" />
      {post.description && <p className="text-[1.1rem] text-[var(--c-muted)] mb-9 leading-relaxed">{post.description}</p>}
      <div className="post-body">{children}</div>
      <hr className="rule" />
      <a href="/writing/" className="text-button">All writing</a>
    </article>
  );
}
