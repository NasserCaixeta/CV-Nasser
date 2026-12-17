import { StackCategory, Technology } from "@/types";

export const technologies: Technology[] = [
  // AI & Data
  { name: "Python", icon: "python", category: "ai" },
  { name: "Jupyter", icon: "jupyter", category: "ai" },
  { name: "PostgreSQL", icon: "postgresql", category: "ai" },
  { name: "SQL", icon: "postgresql", category: "ai" },
  { name: "MongoDB", icon: "mongodb", category: "ai" },

  // Backend
  { name: "Node.js", icon: "nodejs", category: "backend" },
  { name: "FastAPI", icon: "fastapi", category: "backend" },
  { name: "Flask", icon: "flask", category: "backend" },
  { name: "Redis", icon: "redis", category: "backend" },
  { name: "Docker", icon: "docker", category: "backend" },
  { name: "Git", icon: "git", category: "backend" },
  { name: "VS Code", icon: "vscode", category: "backend" },

  // Interface
  { name: "React", icon: "react", category: "interface" },
  { name: "TypeScript", icon: "typescript", category: "interface" },
  { name: "JavaScript", icon: "javascript", category: "interface" },
  { name: "Next.js", icon: "nextjs", category: "interface" },
  { name: "HTML5", icon: "html5", category: "interface" },
  { name: "CSS3", icon: "css3", category: "interface" },
  { name: "Tailwind CSS", icon: "tailwindcss", category: "interface" },
  { name: "Figma", icon: "figma", category: "interface" },
];

export const getStackByCategory = (category: StackCategory) =>
  technologies.filter((tech) => tech.category === category);
