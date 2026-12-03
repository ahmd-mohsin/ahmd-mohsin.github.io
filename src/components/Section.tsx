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
    <section id={id} className={cn("scroll-mt-8", className)}>
      {title && (
        <h2 className="text-[1.5rem] font-semibold leading-tight mb-5">{title}</h2>
      )}
      {children}
    </section>
  );
}
