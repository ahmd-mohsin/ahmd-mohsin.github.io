import { ReactNode } from "react";
import type { Post } from "@/lib/writing";

/**
 * PostFrame — the shared chrome for an essay or paper write-up: a centered link
 * home, a centered title, author and date, a thin rule, then the body.
 */
export function PostFrame({ post, children }: { post: Post; children: ReactNode }) {
  return (
    <article className="column pt-10 pb-20">
      <nav className="text-center mb-10">
        <a
          href="/"
          className="italic text-[1.15rem] text-[#333333] underline decoration-1 underline-offset-[0.2em] hover:text-[#0056b3]"
        >
          Muhammad Ahmed Mohsin
        </a>
      </nav>

      <header className="text-center">
        <h1 className="text-[2rem] sm:text-[2.5rem] font-medium leading-[1.2] mb-4">{post.title}</h1>
        <p className="text-[1.1rem] my-1">
          {post.authors ? `By ${post.authors}` : "By Muhammad Ahmed Mohsin"}
        </p>
        <p className="meta my-1">
          {post.date}
          {post.readingTime && <> · {post.readingTime}</>}
        </p>
        {post.kind === "paper" && (
          <p className="meta my-1">
            Paper write-up
            {post.venue && <>, {post.venue}</>}
            {post.external && (
              <>
                {" "}
                ·{" "}
                <a href={post.external} target="_blank" rel="noopener noreferrer" className="link not-italic">
                  arXiv
                </a>
              </>
            )}
          </p>
        )}
      </header>

      <hr className="rule" />

      {post.description && <p className="italic text-[#666666] mb-8">{post.description}</p>}

      <div className="post-body">{children}</div>

      <hr className="rule" />
      <p className="text-center text-[0.95rem]">
        <a href="/writing" className="link">
          ← All writing
        </a>
      </p>
    </article>
  );
}
