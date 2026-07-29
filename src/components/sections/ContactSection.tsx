"use client";

import { AnimatedElement } from "@/components/ui/AnimatedElement";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { SocialLinks } from "@/components/shared/SocialLinks";
import { Dictionary } from "@/i18n/getDictionary";
import { Mail } from "lucide-react";
import Image from "next/image";

interface ContactSectionProps {
  dictionary: Dictionary;
}

const nightLights = [
  { left: "8%", top: "18%", delay: "-0.4s" },
  { left: "18%", top: "36%", delay: "-1.8s" },
  { left: "31%", top: "14%", delay: "-2.7s" },
  { left: "43%", top: "27%", delay: "-1.1s" },
  { left: "58%", top: "17%", delay: "-3.3s" },
  { left: "70%", top: "38%", delay: "-2.2s" },
  { left: "83%", top: "20%", delay: "-0.8s" },
  { left: "92%", top: "43%", delay: "-2.9s" },
] as const;

export function ContactSection({ dictionary }: ContactSectionProps) {
  const { contact, personal } = dictionary;

  return (
    <section
      id="contact"
      className="relative isolate w-full overflow-hidden border-y-2 border-blue-300 bg-night py-20 md:py-28"
    >
      <Image
        src="/images/pixel/cta-city-clean-v2.webp"
        alt=""
        fill
        sizes="100vw"
        className="-z-30 object-cover object-center [image-rendering:pixelated]"
      />
      <div
        className="absolute inset-0 -z-20 bg-[#041433]/90"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(16,68,132,0.12),rgba(2,12,38,0.78))]"
        aria-hidden="true"
      />
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        {nightLights.map((light, index) => (
          <span
            key={index}
            className="pixel-cta-light"
            style={{
              left: light.left,
              top: light.top,
              animationDelay: light.delay,
            }}
          />
        ))}
      </div>
      <span
        className="pixel-contact-raster-lights absolute -z-10"
        data-contact-raster-lights
        aria-hidden="true"
      />

      <div className="container mx-auto px-6">
        <AnimatedElement>
          <div data-section-reveal-group>
            <SectionTitle
              title={contact.title}
              subtitle={contact.subtitle}
              className="mb-10 [&_h2]:text-white [&_p]:text-blue-100"
            />

            <div className="text-center">
              <a
                href={`mailto:${personal.email}`}
                className="pixel-contact-email focus-pixel pixel-button mb-8 inline-flex min-h-12 max-w-full items-center gap-3 border-cyan-200 bg-[#082457] px-5 py-3 font-display text-sm text-cyan-100 shadow-[4px_4px_0_#1768d1] hover:bg-[#0d3372] md:text-base"
              >
                <Mail size={24} aria-hidden="true" />
                <span className="break-all">{personal.email}</span>
              </a>

              <p className="mb-6 font-display text-xs uppercase tracking-[0.16em] text-blue-100">
                {contact.connect}
              </p>

              <SocialLinks
                personal={personal}
                className="justify-center [&_a]:flex [&_a]:min-h-11 [&_a]:min-w-11 [&_a]:items-center [&_a]:justify-center [&_a]:border-2 [&_a]:border-blue-200 [&_a]:bg-[#082457] [&_a]:text-blue-100 [&_a]:shadow-[3px_3px_0_#1768d1] [&_a]:outline-none [&_a]:transition-[transform,background-color,box-shadow] [&_a]:duration-150 [&_a]:[transition-timing-function:steps(2,end)] [&_a:hover]:-translate-y-0.5 [&_a:hover]:bg-[#10418b] [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-cyan-200 [&_a:active]:translate-x-0.5 [&_a:active]:translate-y-0.5 [&_a:active]:shadow-[1px_1px_0_#1768d1]"
                iconSize={24}
              />
            </div>
          </div>
        </AnimatedElement>
      </div>
    </section>
  );
}
