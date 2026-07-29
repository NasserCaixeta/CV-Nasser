import { FolderCode } from "lucide-react";
import { cn } from "@/lib/utils";

interface PixelPlaceholderProps {
  label: string;
  className?: string;
}

export function PixelPlaceholder({
  label,
  className,
}: PixelPlaceholderProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        "relative aspect-[4/3] overflow-hidden border-2 border-border bg-background",
        "pixel-grid-bg flex items-center justify-center",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="absolute left-3 top-3 size-2 bg-accent"
      />
      <span
        aria-hidden="true"
        className="absolute right-3 top-3 size-2 bg-foreground"
      />
      <span
        aria-hidden="true"
        className="absolute bottom-3 left-3 size-2 bg-foreground"
      />
      <span
        aria-hidden="true"
        className="absolute bottom-3 right-3 size-2 bg-accent"
      />
      <span
        aria-hidden="true"
        className="grid size-16 place-items-center border-2 border-foreground bg-card shadow-[4px_4px_0_var(--color-border)]"
      >
        <FolderCode className="size-8 text-accent" strokeWidth={1.75} />
      </span>
    </div>
  );
}
