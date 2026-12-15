import { Section } from "@/components/Section";

export function ContactSection() {
  return (
    <Section id="contact" title="Let’s talk">
      <p className="max-w-[54ch] text-[20px] leading-relaxed">
        I am always open to discussing new research collaborations and opportunities.
      </p>
      <p className="mt-4">
        <a href="mailto:muahmed@stanford.edu" className="link text-[25px] sm:text-[29px]" data-testid="link-email">
          muahmed@stanford.edu
        </a>
      </p>
      <p className="ui-sans mt-3 text-[14px] text-[var(--c-muted)]">Based at Stanford, California.</p>
    </Section>
  );
}
