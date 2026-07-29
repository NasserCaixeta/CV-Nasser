import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "accent" | "outline";
  className?: string;
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  const variants = {
    default: "border-border bg-card text-muted",
    accent: "border-accent/60 bg-accent/10 text-accent",
    outline: "border-border bg-transparent text-foreground",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[2px] border-2 px-3 py-1 font-display text-xs font-medium uppercase tracking-wide",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
