"use client";

import { AnimatedElement } from "@/components/ui/AnimatedElement";
import { Badge } from "@/components/ui/Badge";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Dictionary } from "@/i18n/getDictionary";
import Image from "next/image";

interface AboutSectionProps {
  dictionary: Dictionary;
}

export function AboutSection({ dictionary }: AboutSectionProps) {
  const { about, personal } = dictionary;

  return (
    <section
      id="about"
      className="relative overflow-hidden py-20 md:py-28 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-2 border-y-2 border-foreground bg-[repeating-linear-gradient(90deg,var(--color-accent)_0_24px,var(--color-card)_24px_48px)]"
      />

      <div className="container mx-auto px-6">
        <AnimatedElement>
          <div data-section-reveal-group>
            <SectionTitle
              title={about.title}
              className="mb-12 text-left md:mb-16"
            />

            <div className="grid items-center gap-14 lg:grid-cols-[minmax(18rem,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
              <div
                className="pixel-about-frame relative mx-auto w-full max-w-sm lg:mx-0"
                data-about-frame
              >
                <div
                  aria-hidden="true"
                  className="pixel-about-corner pixel-about-corner-start absolute -left-3 -top-3 size-8 border-2 border-foreground bg-accent"
                  data-about-corner
                />
                <div
                  aria-hidden="true"
                  className="pixel-about-corner pixel-about-corner-end absolute -bottom-3 -right-3 size-8 border-2 border-foreground bg-[#ffd166]"
                  data-about-corner
                />
                <div className="relative aspect-[3/4] border-2 border-foreground bg-card p-2 shadow-[10px_10px_0_#b9cbe3]">
                  <div className="relative size-full overflow-hidden border-2 border-foreground bg-[#dcecff]">
                    <Image
                      src="/images/Foto profissional minha.png"
                      alt={personal.name}
                      fill
                      sizes="(min-width: 1024px) 24rem, (min-width: 640px) 24rem, calc(100vw - 3rem)"
                      className="origin-top scale-[1.075] object-cover object-top"
                    />
                  </div>
                </div>
              </div>

              <div className="border-l-4 border-accent pl-5 sm:pl-8">
                <h3 className="max-w-2xl font-display text-2xl leading-snug font-bold text-foreground sm:text-3xl">
                  {about.headline}
                </h3>

                <div className="mt-7 space-y-5">
                  {personal.bio.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="max-w-3xl text-base leading-7 text-muted sm:text-lg sm:leading-8"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>

                <ul
                  className="mt-8 flex flex-wrap gap-3"
                  aria-label={about.title}
                >
                  {personal.highlights.map((highlight) => (
                    <li key={highlight}>
                      <Badge variant="accent" className="pixel-motion-badge">
                        {highlight}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </AnimatedElement>
      </div>
    </section>
  );
}
