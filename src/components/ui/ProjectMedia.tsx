"use client";

import Image from "next/image";
import { useState } from "react";
import type { LocalizedProject } from "@/i18n/getDictionary";
import { cn } from "@/lib/utils";
import { PixelPlaceholder } from "./PixelPlaceholder";

interface ProjectMediaProps {
  project: Pick<LocalizedProject, "image" | "imageAlt" | "title">;
  fallbackLabel?: string;
  sizes: string;
  className?: string;
  imageClassName?: string;
}

export function ProjectMedia({
  project,
  fallbackLabel,
  sizes,
  className,
  imageClassName,
}: ProjectMediaProps) {
  const { image, imageAlt, title } = project;
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const imageLabel = imageAlt ?? title;
  const placeholderLabel = fallbackLabel ?? imageLabel;
  const canRenderImage = Boolean(image && image !== failedSource);

  return (
    <div className={cn("relative h-full w-full", className)}>
      {canRenderImage && image ? (
        <Image
          src={image}
          alt={imageLabel}
          fill
          sizes={sizes}
          className={cn(
            "object-cover",
            imageClassName,
          )}
          onError={() => setFailedSource(image)}
        />
      ) : (
        <PixelPlaceholder
          label={placeholderLabel}
          className="h-full w-full border-0"
        />
      )}
    </div>
  );
}
