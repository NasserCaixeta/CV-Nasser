export const en = {
  metadata: {
    title: "Nasser Caixeta | Software Developer",
    description:
      "Full Stack Developer focused on React, Python, Node.js, TypeScript, PostgreSQL, and REST APIs.",
    keywords: [
      "Full Stack Developer",
      "Software Developer",
      "Artificial Intelligence",
      "Data Engineering",
      "Python",
      "Node.js",
      "React",
      "TypeScript",
      "Brasilia",
    ],
    siteName: "Nasser Caixeta Portfolio",
  },
  navigation: [
    { label: "About", href: "#about" },
    { label: "Projects", href: "#projects" },
    { label: "Stack", href: "#stack" },
    { label: "Contact", href: "#contact" },
  ],
  personal: {
    name: "Nasser Caixeta",
    title: "Software Developer",
    subtitle:
      "Full Stack Developer focused on React, Python, Node.js, TypeScript, PostgreSQL, and REST APIs.",
    secondarySubtitle:
      "I build web applications, internal systems, dashboards, automations, and AI-powered integrations.",
    bio: [
      "I am a Full Stack Developer and Computer Science student with strong experience using Python for APIs, automation, and AI solutions, alongside React, TypeScript, Node.js, PostgreSQL, and Next.js.",
      "I have experience building web products, internal systems, and dashboards that reduce manual work and organize processes. My projects include prospecting platforms, vehicle history, calorie tracking, financial management, and applied AI solutions.",
      "My background in IT, data, and automation helps me build practical solutions that connect frontend, backend, databases, and integrations to solve real problems.",
    ],
    email: "nassercaixeta.profissional@gmail.com",
    location: "Brasilia, Federal District, Brazil",
    linkedin: "https://www.linkedin.com/in/nasser-caixeta",
    github: "https://github.com/NasserCaixeta",
    highlights: [
      "React and Node.js",
      "Python and FastAPI",
      "REST APIs",
      "PostgreSQL and data",
      "Automation and applied AI",
    ],
  },
  hero: {
    greeting: "Hi, I am",
    eyebrow: "Full Stack Developer",
    projectsButton: "View projects",
    contactButton: "Get in touch",
    scrollHint: "Scroll to explore",
    sceneAriaLabel: "Pixel-art software development scene",
    sideLinks: [
      { label: "About", href: "#about" },
      { label: "Skills", href: "#stack" },
      { label: "Projects", href: "#projects" },
    ],
  },
  social: {
    github: {
      title: "Explore my GitHub",
      description: "Projects, code, and experiments",
    },
    linkedin: {
      title: "Connect on LinkedIn",
      description: "Experience and professional journey",
    },
  },
  about: {
    title: "About me",
    headline: "Engineering with a full-product perspective.",
  },
  stack: {
    title: "My Stack",
    subtitle:
      "Technologies I use to build APIs, web interfaces, automations, and data-driven solutions.",
    categories: [
      { key: "frontend", title: "Frontend" },
      { key: "backend", title: "Backend" },
      { key: "tools", title: "Tools" },
    ],
  },
  projectsSection: {
    title: "Projects",
    headline:
      "End-to-end solutions built to turn real challenges into digital products.",
    featuredTitle: "Featured projects",
    otherTitle: "Other projects",
    githubCta: "Explore more on GitHub",
  },
  accessibility: {
    skipToContent: "Skip to content",
  },
  loading: {
    ariaLabel: "Loading portfolio",
    label: "Loading",
  },
  notFoundPage: {
    title: "Page not found",
    description: "This portfolio area does not exist or has moved.",
    backHome: "Back to home",
  },
  errorPage: {
    title: "Something went off track",
    description: "This area could not be loaded right now.",
    retry: "Try again",
    backHome: "Back to home",
  },
  contact: {
    title: "Let's work together?",
    subtitle:
      "I am open to opportunities building products with React, Python, FastAPI, Node.js, TypeScript, dashboards, automation, and applied AI.",
    connect: "Connect with me",
  },
  header: {
    connect: "Connect",
    menuAriaLabel: "Toggle menu",
  },
  footer: {
    separator: ",",
  },
  scrollToTop: {
    ariaLabel: "Back to top",
  },
  projectCard: {
    featured: "Featured",
    githubAriaLabel: "View on GitHub",
    demoAriaLabel: "View demo",
    details: "View details →",
  },
  projectPage: {
    notFound: "Project not found",
    backToProjects: "Back to projects",
    githubButton: "View on GitHub",
    demoButton: "View Demo",
  },
  projects: [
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
      image: "/images/projects/nota-tecnica.webp",
      imageAlt: "Nota Técnica platform home page",
      featured: true,
    },
    {
      slug: "calocount-backend",
      title: "CaloCount",
      description:
        "A nutrition assistant that logs meals, tracks calories, and recognizes food from images with artificial intelligence.",
      longDescription:
        "CaloCount makes nutrition tracking easier by bringing meals, goals, and daily intake into a clear experience. AI image analysis helps identify food and turns everyday records into useful insights for more informed choices. The application combines a React interface with authentication, PostgreSQL, and a Python API built with FastAPI.",
      technologies: ["React", "TypeScript", "Python", "PostgreSQL", "FastAPI", "Google Gemini"],
      githubUrl: "https://github.com/NasserCaixeta/Calocount-Backend",
      image: "/images/projects/calocount.webp",
      imageAlt: "CaloCount application dashboard",
      featured: true,
    },
    {
      slug: "camelbox-financas",
      title: "Camelbox Finanças",
      description:
        "A financial platform that turns statements and bills into automatically organized expenses, categories, and visual insights.",
      longDescription:
        "Camelbox Finanças removes the manual work from organizing expenses: users upload statements or bills in PDF format, the platform extracts and categorizes transactions with AI, then presents the results in dashboards. It includes authentication, subscriptions, and background processing through a Python and FastAPI service supported by PostgreSQL, Celery, and Redis.",
      technologies: ["React", "Python", "FastAPI", "PostgreSQL", "Celery", "Redis", "Google Gemini"],
      githubUrl: "https://github.com/NasserCaixeta/PI4-Backend",
      image: "/images/projects/camelbox-financas.webp",
      imageAlt: "Camelbox Finanças platform home page",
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
      slug: "advocacia-pedro-ribeiro",
      title: "Pedro Ribeiro Law Firm",
      description:
        "A digital presence for a business and contract law firm, designed to inform, build trust, and turn visits into conversations.",
      longDescription:
        "The website presents legal services clearly, builds the firm's authority through articles, and guides potential clients toward direct contact. The team can edit content through an integrated Sanity CMS dashboard without changing code, supported by secure WhatsApp integration, a responsive interface, and Vercel deployment.",
      technologies: ["Next.js", "TypeScript", "Tailwind CSS", "Sanity CMS", "Vitest", "Vercel"],
      githubUrl: "https://github.com/NasserCaixeta/Projeto-Advocacia-PedroSilva",
      liveUrl: "https://projeto-advocacia-pedro-silva.vercel.app",
    },
    {
      slug: "gois-ticket",
      title: "Góis-Ticket",
      description:
        "A support hub that helps IT teams track requests, priorities, and resolutions with greater clarity.",
      longDescription:
        "Góis-Ticket centralizes support requests and gives teams a clear view of statuses, priorities, and resolutions. Its dashboard improves visibility into the service workflow and reduces manual follow-up through a web interface, Node.js services, and MongoDB persistence.",
      technologies: ["React", "Node.js", "JavaScript", "MongoDB"],
      githubUrl: "https://github.com/NasserCaixeta/PI3-FrontEnd",
    },
    {
      slug: "forte-asset-manager",
      title: "Forte Asset Manager",
      description: "Asset control that shows where each device is, who uses it, and which equipment remains available.",
      longDescription:
        "Forte Asset Manager gives IT teams a centralized view of laptops, monitors, and other equipment. Teams can assign assets to employees, identify available items, and replace spreadsheets and manual controls. The solution uses React, Node.js, TypeScript, and PostgreSQL.",
      technologies: ["React", "TypeScript", "Node.js", "PostgreSQL"],
      githubUrl:
        "https://github.com/NasserCaixeta/desafio-full-stack-forte-tecnologias",
    },
    {
      slug: "crash-recovery",
      title: "Crash Recovery System",
      description: "Resilient infrastructure that detects failures automatically and keeps tasks running when a worker goes offline.",
      longDescription:
        "The solution continuously monitors workers, identifies interruptions through heartbeats, and redistributes tasks to active instances. The flow demonstrates how distributed services can preserve availability and balanced workloads even when failures occur.",
      technologies: ["JavaScript", "Node.js", "WebSockets", "Docker"],
      githubUrl: "https://github.com/NasserCaixeta/Crash-Recovery",
    },
    {
      slug: "org-scraper",
      title: "OrgScraper",
      description:
        "Automated research that turns company websites into useful context for sales teams to approach better-prepared leads.",
      longDescription:
        "OrgScraper visits company websites, gathers information about their business and services, and delivers an analysis ready for prospecting. Built with Python, BeautifulSoup, and Flask, it reduces manual research time and helps sales teams enter each conversation with better context.",
      technologies: ["Python", "BeautifulSoup", "Flask", "React"],
      githubUrl: "https://github.com/NasserCaixeta/desafiobna",
    },
    {
      slug: "tutor-connect",
      title: "TutorConnect",
      description: "A space that brings students and teachers together and makes it easier to find, compare, and schedule private lessons.",
      longDescription:
        "TutorConnect offers a teacher catalog so students can find the profile that best matches their needs and communicate directly to arrange lessons. The experience shortens the path from discovery to scheduling through a simple flow.",
      technologies: ["React", "JavaScript", "Node.js", "MongoDB"],
      githubUrl: "https://github.com/NasserCaixeta/PI2-REACT",
    },
    {
      slug: "data-analysis-project",
      title: "Research Vacancy Data Analysis",
      description: "A visual analysis that turns national research vacancy data into demographic breakdowns and comparable indicators.",
      longDescription:
        "The analysis organizes national research vacancies by age, gender, number of candidates, and other demographic variables. Python, Pandas, and statistical visualizations turn raw data into comparisons and insights that are easier to interpret.",
      technologies: ["Python", "Pandas", "Jupyter Notebook", "Matplotlib"],
      githubUrl: "https://github.com/NasserCaixeta/Data-Analysis-Project",
    },
    {
      slug: "cv-nasser",
      title: "Personal Portfolio",
      description:
        "An interactive experience presenting my journey, products, and approach to turning problems into software.",
      longDescription:
        "This portfolio organizes projects, skills, and experience into a distinctive visual narrative with pixel art and responsive interactions. The experience is designed to load quickly, work across screen sizes, and make my work easy to discover.",
      technologies: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"],
      githubUrl: "https://github.com/NasserCaixeta/CV-Nasser",
      liveUrl: "https://nassercaixeta.vercel.app",
    },
    {
      slug: "padaria-costao",
      title: "Padaria Costão Website",
      description: "A digital storefront presenting products, location, and contact channels for a local bakery.",
      longDescription:
        "Padaria Costão gained a simple, direct online presence to showcase products, help customers find the store, and make contact easier. The freelance delivery prioritized accessible navigation and essential information for the local audience.",
      technologies: ["HTML", "CSS", "JavaScript"],
      githubUrl: "https://github.com/NasserCaixeta/ProjetoPadaria",
    },
    {
      slug: "fake-pinterest",
      title: "FakePinterest",
      description: "A social gallery for discovering, saving, and organizing images into personal collections.",
      longDescription:
        "The application lets users create visual collections, organize pins by category, and explore images through a personalized experience. User accounts and SQLite persistence keep each collection available and organized.",
      technologies: ["HTML", "CSS", "JavaScript", "Python", "Flask", "SQLite"],
      githubUrl: "https://github.com/NasserCaixeta/ProjetoFakePinterest",
    },
  ],
} as const;
