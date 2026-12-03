import { Section } from "@/components/Section";
import { Sprite, sprites } from "@/components/Sprite";
import { posts } from "@/lib/writing";

/** Recent essays and paper write-ups, listed like a blog index. */
export function WritingSection() {
  return (
    <Section id="writing" title="Writing">
      {/* Small wizard beside the first entries; the list wraps around him. */}
      <Sprite
        sheet={sprites.wizardWriting}
        width={112}
        label="Pixel-art animation of a wizard writing a spell"
        className="float-right ml-5 mb-2 -mt-14"
      />
      <ul className="space-y-5">
        {posts.map((p) => {
          const href = p.kind === "paper" ? `/papers/${p.slug}` : `/writing/${p.slug}`;
          return (
            <li key={p.slug}>
              <p className="font-medium leading-snug">
                <a href={href} className="link">
                  {p.title}
                </a>
              </p>
              <p className="meta text-[0.95rem]">
                {p.date}
                {p.kind === "paper" && <> · paper write-up</>}
              </p>
              <p className="text-[0.95rem] leading-snug mt-1">{p.description}</p>
            </li>
          );
        })}
      </ul>
      <p className="mt-6 text-[0.95rem]">
        <a href="/writing" className="link italic">
          All writing
        </a>
      </p>
    </Section>
  );
}
