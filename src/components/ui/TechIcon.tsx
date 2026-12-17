import Image from "next/image";
import { Plug } from "lucide-react";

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
  azure: "https://cdn.jsdelivr.net/npm/devicon@2.16.0/icons/azure/azure-original.svg",
  claude: "https://cdn.jsdelivr.net/npm/simple-icons@13.21.0/icons/claude.svg",
  openai: "https://cdn.jsdelivr.net/npm/simple-icons@13.21.0/icons/openai.svg",
  aws: "https://cdn.jsdelivr.net/npm/simple-icons@13.21.0/icons/amazonwebservices.svg",
};

// simple-icons ship black single-colour glyphs; .mono turns them white on the dark cards
const monoIcons = new Set(["claude", "openai", "aws"]);

export function TechIcon({ name, icon }: { name: string; icon: string }) {
  if (icon === "mcp") {
    return (
      <span className="tech">
        <Plug size={20} strokeWidth={1.8} aria-hidden="true" />
        {name}
      </span>
    );
  }
  const iconUrl = iconUrls[icon] || iconUrls.javascript;

  return (
    <span className="tech">
      <Image src={iconUrl} alt="" width={20} height={20} unoptimized className={monoIcons.has(icon) ? "mono" : undefined} />
      {name}
    </span>
  );
}
