import { cn } from "@/lib/utils";

interface PixelPanelProps {
  label: string;
  children: React.ReactNode;
  className?: string;
}

export function PixelPanel({
  label,
  children,
  className,
}: PixelPanelProps) {
  return (
    <section
      className={cn(
        "pixel-border pixel-shadow overflow-hidden bg-night text-white",
        className
      )}
    >
      <header className="flex items-center justify-between border-b border-sky-300/40 px-3 py-1 font-display text-xs uppercase tracking-wide">
        <span>{label}</span>
        <span aria-hidden="true">▪ ▪</span>
      </header>
      <div className="p-3 font-mono text-xs">{children}</div>
    </section>
  );
}
