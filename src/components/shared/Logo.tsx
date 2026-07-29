import Link from "next/link";
import { Code2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  href: string;
  className?: string;
}

export function Logo({ href, className }: LogoProps) {
  return (
    <Link
      href={href}
      className={cn(
        "focus-pixel inline-flex items-center gap-2 border-2 border-transparent px-1 py-0.5 font-display text-sm font-bold uppercase tracking-wide text-foreground transition-colors hover:text-accent focus:outline-none sm:text-base",
        className
      )}
    >
      <Code2 className="size-5 text-accent" aria-hidden="true" />
      <span>Nasser Caixeta</span>
    </Link>
  );
}
