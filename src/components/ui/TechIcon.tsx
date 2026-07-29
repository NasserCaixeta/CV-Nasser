import { cn } from "@/lib/utils";
import Image from "next/image";

interface TechIconProps {
  name: string;
  icon: string;
  className?: string;
}

const iconUrls: Record<string, string> = {
  react: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg",
  typescript: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg",
  javascript: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg",
  nextjs: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg",
  html5: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg",
  css3: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg",
  tailwindcss: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg",
  python: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg",
  nodejs: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg",
  fastapi: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/fastapi/fastapi-original.svg",
  flask: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/flask/flask-original.svg",
  postgresql: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg",
  mongodb: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg",
  redis: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/redis/redis-original.svg",
  git: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg",
  docker: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg",
  figma: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg",
  vscode: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg",
  jupyter: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/jupyter/jupyter-original.svg",
};

export function TechIcon({ name, icon, className }: TechIconProps) {
  const iconUrl = iconUrls[icon] || iconUrls.javascript;

  return (
    <div
      className={cn(
        "pixel-tech-card group flex min-h-28 flex-col items-center justify-center gap-3 rounded-[2px] border-2 border-border bg-background p-3 shadow-[4px_4px_0_#d9e5f3]",
        "transition-[transform,box-shadow,border-color,background-color] duration-150 [transition-timing-function:steps(2,end)]",
        "hover:-translate-y-1 hover:border-accent hover:bg-[#f4f9ff] hover:shadow-[4px_8px_0_#c8daee]",
        "motion-reduce:transform-none motion-reduce:transition-none",
        className
      )}
    >
      <span className="pixel-tech-icon flex size-14 shrink-0 items-center justify-center border border-border bg-card">
        <Image
          src={iconUrl}
          alt=""
          width={48}
          height={48}
          className="size-10 object-contain transition-[filter] duration-150 [transition-timing-function:steps(2,end)] group-hover:brightness-110 group-hover:drop-shadow-[0_0_5px_rgba(23,104,209,0.55)] motion-reduce:transition-none"
          unoptimized
        />
      </span>
      <span className="pixel-tech-label text-center font-display text-[10px] leading-4 font-semibold text-muted sm:text-xs">
        {name}
      </span>
    </div>
  );
}
