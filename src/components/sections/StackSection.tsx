"use client";

import { AnimatedElement } from "@/components/ui/AnimatedElement";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { TechIcon } from "@/components/ui/TechIcon";
import { getStackByCategory } from "@/data/stack";
import { Dictionary } from "@/i18n/getDictionary";

interface StackSectionProps {
  dictionary: Dictionary;
}

export function StackSection({ dictionary }: StackSectionProps) {
  const { stack } = dictionary;

  return (
    <section id="stack" className="pixel-grid-bg py-20 md:py-28 lg:py-32">
      <div className="container mx-auto px-6">
        <AnimatedElement>
          <div data-section-reveal-group>
            <SectionTitle
              title={stack.title}
              subtitle={stack.subtitle}
            />

            <div className="space-y-10">
              {stack.categories.map((category) => {
                const technologies = getStackByCategory(category.key);

                return (
                  <section
                    key={category.key}
                    aria-labelledby={`stack-category-${category.key}`}
                    className="border-2 border-foreground bg-card shadow-[8px_8px_0_#c8daee]"
                  >
                    <div className="flex items-center gap-3 border-b-2 border-foreground bg-[#eaf3ff] px-4 py-3 sm:px-6">
                      <span
                        aria-hidden="true"
                        className="pixel-stack-indicator size-3 border-2 border-foreground bg-accent"
                        data-stack-indicator
                      />
                      <h3
                        id={`stack-category-${category.key}`}
                        className="font-display text-base font-bold uppercase tracking-wider text-foreground sm:text-lg"
                      >
                        {category.title}
                      </h3>
                      <span
                        aria-hidden="true"
                        className="ml-auto font-display text-xs text-muted"
                      >
                        {String(technologies.length).padStart(2, "0")}
                      </span>
                    </div>

                    <ul className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 sm:p-6 md:grid-cols-4 lg:grid-cols-7">
                      {technologies.map((tech) => (
                        <li key={tech.name} className="h-full">
                          <TechIcon
                            name={tech.name}
                            icon={tech.icon}
                            className="h-full"
                          />
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          </div>
        </AnimatedElement>
      </div>
    </section>
  );
}
