import { cn } from "@/lib/utils";

interface SectionTitleProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  className?: string;
}

export function SectionTitle({
  title,
  subtitle,
  eyebrow,
  className,
}: SectionTitleProps) {
  return (
    <div className={cn("mb-12 text-center", className)}>
      {eyebrow && (
        <p className="mb-3 font-display text-xs uppercase tracking-[0.18em] text-accent">
          {eyebrow}
        </p>
      )}
      <h2 className="mb-4 font-display text-3xl font-bold text-foreground md:text-4xl">
        {title}
      </h2>
      {subtitle && <p className="text-muted text-lg max-w-2xl mx-auto">{subtitle}</p>}
    </div>
  );
}
