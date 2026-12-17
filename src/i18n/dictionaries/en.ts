export const en = {
  metadata: {
    title: "Nasser Caixeta | AI Engineer",
    description:
      "AI Engineer and full stack developer: applied LLMs, automation, data extraction and web applications with Python, React, Node.js and TypeScript.",
    keywords: [
      "AI Engineer",
      "Full Stack Developer",
      "Artificial Intelligence",
      "LLMs",
      "Python",
      "Node.js",
      "React",
      "TypeScript",
      "Brasilia",
    ],
    siteName: "Nasser Caixeta Portfolio",
  },
  navigation: [
    { label: "ABOUT", href: "#about" },
    { label: "PROJECTS", href: "#projects" },
    { label: "STACK", href: "#stack" },
    { label: "CONTACT", href: "#contact" },
  ],
  personal: {
    name: "Nasser Caixeta",
    title: "AI Engineer",
    subtitle:
      "I build applied AI solutions, from models and automations to APIs and web interfaces, with Python, React, Node.js and TypeScript.",
    bio: [
      "I am an AI engineer and full stack developer, a Computer Science student with strong hands-on work in Python for APIs, automation and AI solutions.",
      "I build chatbots, technical ticket analysis, and data extraction from documents and images with LLMs such as Google Gemini, along with asynchronous workflows using Celery and Redis. My projects include calorie tracking with food image analysis, a financial API that extracts transactions from PDF statements, ticketing systems and IT asset management.",
      "My background in IT, data and automation helps me connect models, backend, databases and frontend to solve real problems, from raw data to a live product.",
    ],
    email: "nassercaixeta.profissional@gmail.com",
    location: "Brasilia, Federal District, Brazil",
    linkedin: "https://www.linkedin.com/in/nasser-caixeta",
    github: "https://github.com/NasserCaixeta",
    highlights: ["Applied LLMs", "Automation", "Data extraction", "APIs and full stack"],
  },
  hero: {
    tagline: "AI ENGINEER · FULL STACK · BRASÍLIA",
    enterCta: "ENTER THE CITY ↓",
  },
  about: {
    kicker: "01 — OPERATOR",
    title: "From raw data to a live product.",
  },
  projectsSection: {
    kicker: "02 — DISTRICTS",
    title: "Projects in operation",
    intro: "Each project is a district of the city. Open one to see the details, the code and the demo.",
    featured: "FEATURED",
    githubCta: "EXPLORE MORE ON GITHUB ↗",
  },
  stack: {
    kicker: "03 — IMPLANTS",
    title: "Stack",
    categories: [
      { key: "ai", title: "AI & DATA" },
      { key: "tools", title: "AI TOOLING" },
      { key: "backend", title: "BACKEND" },
      { key: "cloud", title: "CLOUD" },
      { key: "interface", title: "INTERFACE" },
    ],
  },
  contact: {
    kicker: "04 — CORE",
    title: "Shall we build something intelligent?",
    subtitle:
      "Open to AI engineering and full stack roles and projects: applied LLMs, automation, data extraction, APIs and web applications.",
  },
  header: {
    available: "Available",
    navAriaLabel: "Sections",
  },
  city: {
    loading: "LOADING CITY",
    hint: "SCROLL TO WALK ↓",
  },
  footer: {
    builtWith: "city modeled in Blender, rendered in real time with three.js",
    credits:
      '3D models (CC BY 4.0, Sketchfab): "Classic Muscle car" by Lexyc16 · "Derby car. Free" by FelikinRuslan · "Wyvern concept car - FREE" by NETRUNNER_pl · "Zhiguli Soviet Cars" by spacelynxcanfly · "Cyberpunk skyscraper" by Artemis26 · "G1 Cyberpunk Building" by alexinsouratselou · "Asian Shop Pack Free Gameready" and "Asian Shop 1" by abhayexe · "Japanese neon sign set" by ydvisual. CC0 textures: ambientCG and Poly Haven. Animations: Mixamo.',
  },
  projectPage: {
    notFound: "Project not found",
    backToProjects: "Back to projects",
    githubButton: "VIEW ON GITHUB ↗",
    demoButton: "VIEW DEMO ↗",
  },
  projects: [
    {
      slug: "socio-digital",
      title: "Sócio Digital",
      description:
        "AI tax assistant for Brazilian micro and small businesses: RAG over tax law with cited sources, tasks and MEI/Simples simulations.",
      longDescription:
        "Tax copilot for Brazilian micro and small businesses, built by Group 08 in Challenge 2 of the AI Residency (Instituto Eldorado / UnB). The assistant answers questions in each company's context using RAG over tax legislation, opens the exact passage of the law it cites, turns guidance into tasks and simulates MEI and Simples Nacional scenarios. I worked on solution architecture: system topology, keeping deterministic calculation apart from the LLM, security/LGPD, service contracts and architecture decisions.",
      technologies: ["Python", "FastAPI", "RAG", "Ollama", "Gemini", "DeepSeek", "Docker", "TypeScript"],
      githubUrl: "https://github.com/SocioDigital-Official/SocioDigital",
      liveUrl: "https://sociodigital-official.github.io/SocioDigital/",
      featured: true,
    },
    {
      slug: "checa-ai",
      title: "checa-ai",
      description:
        "WhatsApp bot that fact-checks fake news: forward a message and get an evidence-based verdict with sources.",
      longDescription:
        "WhatsApp bot against misinformation, built by Group 09 in Challenge 1 of the AI Residency (Instituto Eldorado / UnB). Users forward links and messages and get a granular verdict (supported, contradicted or inconclusive) with the sources used. I was the backend specialist and AI orchestrator: a FastAPI API in hexagonal architecture, the Evolution API webhook, PostgreSQL persistence with an outbox, Redis Streams queues and workers that orchestrate Gemini and the vector-search fact-checking service.",
      technologies: ["Python", "FastAPI", "PostgreSQL", "Redis", "Gemini", "Qdrant", "Docker", "WhatsApp"],
      featured: true,
    },
    {
      slug: "nota-tecnica",
      title: "Nota Técnica",
      description:
        "A trusted vehicle history platform that connects drivers and repair shops while organizing maintenance, documents, and validation in one place.",
      longDescription:
        "Nota Técnica centralizes vehicle maintenance history to give drivers and repair shops greater transparency. Drivers can follow services and documents, while repair shops record work and build their reputation. The MVP includes authentication, registration, administrative validation, a public history preview, and shop ranking, powered by React and an asynchronous Python API with FastAPI, PostgreSQL, migrations, and automated tests.",
      technologies: ["React", "TypeScript", "Python", "FastAPI", "PostgreSQL", "SQLAlchemy", "Pytest"],
      githubUrl: "https://github.com/NasserCaixeta/nota-tecnica-backend",
      liveUrl: "https://nota-tecnica-frontend.vercel.app",
      featured: true,
    },
    {
      slug: "prospect",
      title: "Prospect",
      description:
        "A prospecting hub that finds companies, organizes leads, and makes every stage of the sales workflow visible.",
      longDescription:
        "Prospect brings the prospecting journey into a single workflow, from company discovery to lead organization and team activity tracking. Access roles and dashboards keep priorities and results visible. The React experience synchronizes data with TanStack Query, while Python, FastAPI, PostgreSQL, and browser automation support searches and operations.",
      technologies: ["React", "TypeScript", "Python", "FastAPI", "PostgreSQL", "Playwright", "TanStack Query"],
      githubUrl: "https://github.com/NasserCaixeta/Prospect-backend",
      liveUrl: "https://prospect-umber.vercel.app",
    },
    {
      slug: "calocount-backend",
      title: "CaloCount",
      description:
        "Full stack calorie tracking application with meal logging and AI-powered food image analysis.",
      longDescription:
        "Full stack calorie tracking application with meal logging, daily tracking, and AI-powered food image analysis. The project combines frontend, REST API, authentication, relational database persistence, and integrations to turn meal records into useful user insights.",
      technologies: ["React", "Node.js", "TypeScript", "PostgreSQL", "FastAPI", "Google Gemini"],
      githubUrl: "https://github.com/NasserCaixeta/Calocount-Backend",
      featured: true,
    },
    {
      slug: "camelbox-financas",
      title: "Camelbox Finanças",
      description:
        "Backend API for a financial SaaS with authentication, database persistence, PDF processing, and AI transaction extraction.",
      longDescription:
        "Backend API for a financial SaaS that processes bank statements and credit card bills in PDF format, extracts transactions with AI, categorizes expenses, and provides structured data for dashboards. The solution includes JWT authentication, SQLAlchemy persistence, Alembic migrations, duplicate prevention, and Google Gemini integration.",
      technologies: ["Python", "FastAPI", "SQLAlchemy", "PostgreSQL", "Google Gemini", "JWT"],
      githubUrl: "https://github.com/NasserCaixeta/PI4-Backend",
      featured: true,
    },
  ],
} as const;
