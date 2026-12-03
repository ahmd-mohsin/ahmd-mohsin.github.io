import type { Metadata } from "next";
import { blogPosts, paperPosts, type Post } from "@/lib/writing";
import { Sprite, sprites } from "@/components/Sprite";

export const metadata: Metadata = {
  title: "Writing — Muhammad Ahmed Mohsin",
  description: "Research paper write-ups and essays by Muhammad Ahmed Mohsin.",
};

function PostItem({ post }: { post: Post }) {
  const href = post.kind === "paper" ? `/papers/${post.slug}` : `/writing/${post.slug}`;
  return (
    <li className="mb-8">
      <h2 className="text-[1.5rem] font-semibold leading-[1.25] mb-1">
        <a href={href} className="link">
          {post.title}
        </a>
      </h2>
      <span className="meta text-[0.95rem] block">
        {post.date}
        {post.readingTime && <> · {post.readingTime}</>}
        {post.kind === "paper" && post.venue && <> · {post.venue}</>}
      </span>
      <p className="mt-2">{post.description}</p>
    </li>
  );
}

export default function WritingIndex() {
  return (
    <main className="column pt-10 pb-20">
      <nav className="text-center mb-10">
        <a
          href="/"
          className="italic text-[1.15rem] text-[#333333] underline decoration-1 underline-offset-[0.2em] hover:text-[#0056b3]"
        >
          Muhammad Ahmed Mohsin
        </a>
      </nav>

      {/* Pixel-art wizard, writing. */}
      <Sprite
        sheet={sprites.wizardWriting}
        width={224}
        label="Pixel-art animation of a wizard writing a spell"
        className="mx-auto mb-4"
      />

      <h1 className="text-center text-[2rem] sm:text-[2.5rem] font-normal leading-[1.2] mb-2">Writing</h1>
      <p className="text-center italic opacity-75 mb-12">
        Essays and paper write-ups on preference optimization, test-time scaling, and agents.
      </p>

      {blogPosts.length > 0 && (
        <section className="mb-12">
          <ul>
            {blogPosts.map((p) => (
              <PostItem key={p.slug} post={p} />
            ))}
          </ul>
        </section>
      )}

      {paperPosts.length > 0 && (
        <section>
          <hr className="rule" />
          <p className="meta text-center mb-8">Paper write-ups</p>
          <ul>
            {paperPosts.map((p) => (
              <PostItem key={p.slug} post={p} />
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
