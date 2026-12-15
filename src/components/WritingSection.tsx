import { Section } from "@/components/Section";
import { posts } from "@/lib/writing";

const summaries: Record<string, string> = {
  "plvr": "Turning expert traces into reusable programs for long, multi-step tasks.",
  "cu-dpo": "Learning from continuous preferences across a portfolio of reasoning strategies.",
  "agents-that-whisper": "When agents develop private codes, and what keeps communication auditable.",
  "coverage-preservation-rlvr": "Why reinforcement learning forgets useful answers, and how to preserve them.",
};

export function WritingSection() {
  return (
    <Section id="writing" title="Writing & research notes">
      <ul className="writing-list">
        {posts.map((post) => (
          <li key={post.slug} className="writing-entry">
            <p className="text-label mb-2 text-[var(--c-muted)]">{post.kind === "paper" ? "Paper notes" : "Essay"} · {post.date}</p>
            <h3 className="text-[1.25rem] font-medium leading-tight">
              <a href={post.kind === "paper" ? `/papers/${post.slug}/` : `/writing/${post.slug}/`} className="link">{post.title}</a>
            </h3>
            <p className="mt-3 text-[.95rem] leading-relaxed text-[var(--c-muted)]">{summaries[post.slug] ?? post.description}</p>
          </li>
        ))}
      </ul>
      <p className="mt-7"><a href="/writing/" className="text-button">All writing</a></p>
    </Section>
  );
}
