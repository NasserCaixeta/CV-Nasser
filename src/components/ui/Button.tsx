import { cn } from "@/lib/utils";
import {
  ButtonHTMLAttributes,
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  type ReactElement,
} from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  asChild?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      asChild = false,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "pixel-button focus-pixel inline-flex items-center justify-center font-display uppercase tracking-wide focus:outline-none focus-visible:border-night disabled:pointer-events-none disabled:opacity-50";

    const variants = {
      primary:
        "border-accent bg-accent text-white hover:bg-accent-hover [--pixel-button-active-border:var(--color-night)] [--pixel-button-hover-border:var(--color-accent-hover)]",
      outline:
        "border-accent bg-card text-accent hover:bg-accent hover:text-white [--pixel-button-active-border:var(--color-night)] [--pixel-button-hover-border:var(--color-accent-hover)]",
      ghost:
        "border-transparent bg-transparent text-muted shadow-none hover:bg-card hover:text-foreground [--pixel-button-active-border:var(--color-accent)] [--pixel-button-hover-border:var(--color-border)]",
    };

    const sizes = {
      sm: "px-3 py-1.5 text-xs",
      md: "px-5 py-2.5 text-sm",
      lg: "px-7 py-3 text-base",
    };

    const buttonClassName = cn(
      baseStyles,
      variants[variant],
      sizes[size],
      className
    );

    if (asChild) {
      const child = Children.only(children);

      if (!isValidElement(child)) {
        throw new Error("Button with asChild requires a single React element.");
      }

      const element = child as ReactElement<{ className?: string }>;

      return cloneElement(element, {
        ...props,
        className: cn(buttonClassName, element.props.className),
      } as Partial<{ className?: string }>);
    }

    return (
      <button
        ref={ref}
        className={buttonClassName}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export { Button };
