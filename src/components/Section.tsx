import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface SectionProps {
  id: string;
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Section({ id, title, children, className }: SectionProps) {
  return (
    <section id={id} aria-labelledby={title ? `${id}-heading` : undefined} className={cn("home-section", className)}>
      {title && (
        <h2 id={`${id}-heading`} className="section-heading">{title}</h2>
      )}
      {children}
    </section>
  );
}
