"use client";

import { ChevronDown } from "lucide-react";
import { PixelHeroScene } from "@/components/decorative/PixelHeroScene";
import { Button } from "@/components/ui/Button";
import { Dictionary } from "@/i18n/getDictionary";

interface HeroSectionProps {
  dictionary: Dictionary;
}

export function HeroSection({ dictionary }: HeroSectionProps) {
  const { hero, personal } = dictionary;

  return (
    <section className="pixel-hero relative isolate min-h-[100svh] overflow-hidden bg-[#5fbaff] pt-20">
      <PixelHeroScene ariaLabel={hero.sceneAriaLabel} />

      <div className="pixel-hero-content-shell container relative z-20 mx-auto flex min-h-[calc(100svh-5rem)] items-start px-6 pb-20 pt-[clamp(2rem,4vh,2.25rem)] max-md:pb-28 max-md:pt-16">
        <div className="pixel-hero-copy pixel-hero-copy-arrival max-w-sm md:max-w-lg">
          <p className="mb-4 font-display text-xs uppercase tracking-[0.16em] text-foreground md:mb-3 md:text-sm md:font-bold">
            {hero.eyebrow}
          </p>

          <div>
            <p className="mb-2 text-base font-semibold text-foreground md:text-lg">
              {hero.greeting}
            </p>
            <h1 className="mb-6 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-tight text-foreground max-md:text-[clamp(2rem,10vw,2.5rem)] md:mb-5">
              {personal.name}
            </h1>
          </div>

          <div className="pixel-hero-description mb-8 space-y-3 md:mb-6 md:space-y-2">
            <p className="text-lg font-semibold leading-relaxed text-foreground">
              {personal.subtitle}
            </p>
            <p className="text-sm leading-relaxed text-foreground sm:text-base md:text-lg md:font-semibold">
              {personal.secondarySubtitle}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-row sm:flex-wrap sm:gap-4">
            <Button
              asChild
              variant="primary"
              size="lg"
              className="pixel-hero-cta pixel-hero-cta-primary px-3 text-xs sm:px-7 sm:text-base md:px-4 md:text-sm xl:px-7 xl:text-base"
            >
              <a href="#projects">{hero.projectsButton}</a>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="pixel-hero-cta pixel-hero-cta-secondary px-3 text-xs sm:px-7 sm:text-base md:px-4 md:text-sm xl:px-7 xl:text-base"
            >
              <a href="#contact">{hero.contactButton}</a>
            </Button>
          </div>
        </div>
      </div>

      <div className="pixel-scroll-hint absolute bottom-5 left-1/2 z-20 -translate-x-1/2">
        <a
          href="#about"
          className="focus-pixel flex items-center gap-2 whitespace-nowrap border-2 border-transparent px-3 py-2 font-display text-[10px] uppercase tracking-wider text-foreground hover:text-accent"
        >
          <span>{hero.scrollHint}</span>
          <ChevronDown
            aria-hidden="true"
            size={18}
            className="pixel-scroll-hint-icon"
          />
        </a>
      </div>
    </section>
  );
}
