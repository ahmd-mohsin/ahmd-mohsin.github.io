import { Section } from "@/components/Section";

export function ContactSection() {
  return (
    <Section id="contact" title="Contact">
      <p>
        I am always open to discussing new research collaborations and opportunities. Write to me at{" "}
        <a href="mailto:muahmed@stanford.edu" className="link" data-testid="link-email">
          muahmed@stanford.edu
        </a>
        . I am based at Stanford, California.
      </p>
    </Section>
  );
}
