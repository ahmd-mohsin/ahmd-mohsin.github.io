import type { Metadata } from "next";
import { blogPosts, paperPosts, type Post } from "@/lib/writing";
import { RolloutField } from "@/components/writing/RolloutField";

export const metadata: Metadata = {
  title: "Writing — Muhammad Ahmed Mohsin",
  description: "Research paper write-ups and essays by Muhammad Ahmed Mohsin.",
};

function PostItem({ post }: { post: Post }) {
  const href = post.kind === "paper" ? `/papers/${post.slug}/` : `/writing/${post.slug}/`;
  return (
    <li className="border-t border-[var(--c-rule)] py-7 first:pt-5">
      <p className="text-label mb-3 text-[var(--c-muted)]">{post.date}{post.readingTime && <> · {post.readingTime}</>}</p>
      <h3 className="text-[1.5rem] font-medium leading-tight tracking-[-.02em]">
        <a href={href} className="link">{post.title}</a>
      </h3>
      <p className="mt-3 text-[var(--c-muted)]">{post.description}</p>
    </li>
  );
}

export default function WritingIndex() {
  return (
    <main className="column pb-16">
      <nav className="site-nav" aria-label="Page navigation">
        <a href="/" className="page-home-link"><span className="nav-mark">am.</span> Muhammad Ahmed Mohsin</a>
      </nav>
      <header className="article-header mb-12">
        <p className="section-kicker mb-4">Notes from my research</p>
        <h1 className="text-[3rem] font-normal leading-tight mb-4">Writing</h1>
        <p className="text-[1.15rem] text-[var(--c-muted)]">Essays and paper notes on how language models learn, reason, and act.</p>
        <RolloutField seed="writing" />
      </header>
      {blogPosts.length > 0 && (
        <section className="mb-10" aria-labelledby="essays-heading">
          <h2 id="essays-heading" className="section-heading">Essays</h2>
          <ul>{blogPosts.map((post) => <PostItem key={post.slug} post={post} />)}</ul>
        </section>
      )}
      {paperPosts.length > 0 && (
        <section aria-labelledby="paper-notes-heading">
          <h2 id="paper-notes-heading" className="section-heading">Paper notes</h2>
          <ul>{paperPosts.map((post) => <PostItem key={post.slug} post={post} />)}</ul>
        </section>
      )}
    </main>
  );
}
