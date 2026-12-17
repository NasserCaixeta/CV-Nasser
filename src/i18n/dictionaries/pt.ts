export const pt = {
  metadata: {
    title: "Nasser Caixeta | Engenheiro de IA",
    description:
      "Engenheiro de IA e desenvolvedor full stack: LLMs aplicados, automação, extração de dados e aplicações web com Python, React, Node.js e TypeScript.",
    keywords: [
      "Engenheiro de IA",
      "Desenvolvedor Full Stack",
      "Inteligência Artificial",
      "LLMs",
      "Python",
      "Node.js",
      "React",
      "TypeScript",
      "Brasília",
    ],
    siteName: "Nasser Caixeta Portfolio",
  },
  navigation: [
    { label: "SOBRE", href: "#about" },
    { label: "PROJETOS", href: "#projects" },
    { label: "STACK", href: "#stack" },
    { label: "CONTATO", href: "#contact" },
  ],
  personal: {
    name: "Nasser Caixeta",
    title: "Engenheiro de IA",
    subtitle:
      "Construo soluções com IA aplicada, de modelos e automações a APIs e interfaces web, com Python, React, Node.js e TypeScript.",
    bio: [
      "Sou engenheiro de IA e desenvolvedor full stack, estudante de Ciência da Computação, com forte atuação em Python para APIs, automações e soluções com IA.",
      "Desenvolvo chatbots, análise de tickets técnicos, extração de dados de documentos e imagens com LLMs como o Google Gemini, além de fluxos assíncronos com Celery e Redis. Meus projetos incluem controle de calorias com análise de alimentos por imagem, uma API financeira que extrai transações de extratos em PDF, sistemas de chamados e gestão de ativos de TI.",
      "Minha base em TI, dados e automação me ajuda a conectar modelos, backend, banco de dados e frontend para resolver problemas reais, do dado bruto ao produto no ar.",
    ],
    email: "nassercaixeta.profissional@gmail.com",
    location: "Brasília, Distrito Federal, Brasil",
    linkedin: "https://www.linkedin.com/in/nasser-caixeta",
    github: "https://github.com/NasserCaixeta",
    highlights: ["LLMs aplicados", "Automação", "Extração de dados", "APIs e full stack"],
  },
  hero: {
    tagline: "ENGENHEIRO DE IA · FULL STACK · BRASÍLIA",
    enterCta: "ENTRAR NA CIDADE ↓",
  },
  about: {
    kicker: "01 — OPERADOR",
    title: "Do dado bruto ao produto no ar.",
  },
  projectsSection: {
    kicker: "02 — DISTRITOS",
    title: "Projetos em operação",
    intro: "Cada projeto é um distrito da cidade. Abra para ver os detalhes, o código e a demo.",
    featured: "DESTAQUE",
    githubCta: "EXPLORAR MAIS NO GITHUB ↗",
  },
  stack: {
    kicker: "03 — IMPLANTES",
    title: "Stack",
    categories: [
      { key: "ai", title: "IA E DADOS" },
      { key: "tools", title: "FERRAMENTAS DE IA" },
      { key: "backend", title: "BACKEND" },
      { key: "cloud", title: "CLOUD" },
      { key: "interface", title: "INTERFACE" },
    ],
  },
  contact: {
    kicker: "04 — NÚCLEO",
    title: "Vamos construir algo inteligente?",
    subtitle:
      "Aberto a vagas e projetos de engenharia de IA e desenvolvimento full stack: LLMs aplicados, automação, extração de dados, APIs e aplicações web.",
  },
  header: {
    available: "Disponível",
    navAriaLabel: "Seções",
  },
  city: {
    loading: "CARREGANDO CIDADE",
    hint: "ROLE PARA ANDAR ↓",
  },
  footer: {
    builtWith: "cidade modelada no Blender, renderizada em tempo real com three.js",
    credits:
      'Modelos 3D (CC BY 4.0, Sketchfab): "Classic Muscle car" por Lexyc16 · "Derby car. Free" por FelikinRuslan · "Wyvern concept car - FREE" por NETRUNNER_pl · "Zhiguli Soviet Cars" por spacelynxcanfly · "Cyberpunk skyscraper" por Artemis26 · "G1 Cyberpunk Building" por alexinsouratselou · "Asian Shop Pack Free Gameready" e "Asian Shop 1" por abhayexe · "Japanese neon sign set" por ydvisual. Texturas CC0: ambientCG e Poly Haven. Animações: Mixamo.',
  },
  projectPage: {
    notFound: "Projeto não encontrado",
    backToProjects: "Voltar para projetos",
    githubButton: "VER NO GITHUB ↗",
    demoButton: "VER DEMO ↗",
  },
  projects: [
    {
      slug: "socio-digital",
      title: "Sócio Digital",
      description:
        "Assistente fiscal com IA para MEIs e pequenos negócios: RAG sobre a legislação tributária com citação da norma, tarefas e simulação de MEI/Simples.",
      longDescription:
        "Copiloto fiscal para MEIs e pequenos negócios brasileiros, criado no Grupo 08 do Challenge 2 da Residência em IA (Instituto Eldorado / UnB). O assistente responde dúvidas no contexto de cada empresa com RAG sobre a legislação tributária, abre o trecho da norma citado na resposta, transforma orientações em tarefas e simula cenários de MEI e Simples Nacional. Atuei na arquitetura de soluções: topologia do sistema, separação entre cálculo determinístico e LLM, segurança/LGPD, contratos de serviço e decisões arquiteturais.",
      technologies: ["Python", "FastAPI", "RAG", "Ollama", "Gemini", "DeepSeek", "Docker", "TypeScript"],
      githubUrl: "https://github.com/SocioDigital-Official/SocioDigital",
      liveUrl: "https://sociodigital-official.github.io/SocioDigital/",
      featured: true,
    },
    {
      slug: "checa-ai",
      title: "checa-ai",
      description:
        "Bot de WhatsApp que verifica fake news: o usuário encaminha a notícia e recebe uma avaliação com evidências e fontes.",
      longDescription:
        "Bot de WhatsApp para checagem de desinformação, criado no Grupo 09 do Challenge 1 da Residência em IA (Instituto Eldorado / UnB). O usuário encaminha links e mensagens e recebe uma avaliação granular (sustentada, contradita ou inconclusiva) com as fontes usadas. Fui o especialista de backend e orquestrador de IA: API FastAPI em arquitetura hexagonal, webhook da Evolution API, persistência em PostgreSQL com outbox, filas com Redis Streams e workers que orquestram o Gemini e o serviço de fact-checking com busca vetorial.",
      technologies: ["Python", "FastAPI", "PostgreSQL", "Redis", "Gemini", "Qdrant", "Docker", "WhatsApp"],
      featured: true,
    },
    {
      slug: "nota-tecnica",
      title: "Nota Técnica",
      description:
        "Histórico veicular confiável que aproxima motoristas e oficinas e organiza manutenções, documentos e validações em um só lugar.",
      longDescription:
        "A Nota Técnica centraliza o histórico de manutenção de veículos para dar mais transparência a motoristas e oficinas. O motorista acompanha serviços e documentos, enquanto oficinas registram atendimentos e constroem reputação. O MVP inclui autenticação, cadastros, validação administrativa, prévia pública do histórico e ranking de oficinas, sustentados por React e uma API assíncrona em Python com FastAPI, PostgreSQL, migrações e testes automatizados.",
      technologies: ["React", "TypeScript", "Python", "FastAPI", "PostgreSQL", "SQLAlchemy", "Pytest"],
      githubUrl: "https://github.com/NasserCaixeta/nota-tecnica-backend",
      liveUrl: "https://nota-tecnica-frontend.vercel.app",
      featured: true,
    },
    {
      slug: "prospect",
      title: "Prospect",
      description:
        "Central de prospecção que encontra empresas, organiza leads e dá visibilidade a cada etapa do trabalho comercial.",
      longDescription:
        "O Prospect reúne a jornada de prospecção em um único fluxo, desde a busca de empresas até a organização de leads e o acompanhamento das atividades da equipe. Perfis de acesso e dashboards ajudam a manter prioridades e resultados visíveis. A experiência em React sincroniza dados com TanStack Query, enquanto Python, FastAPI, PostgreSQL e automação de navegação sustentam buscas e operações.",
      technologies: ["React", "TypeScript", "Python", "FastAPI", "PostgreSQL", "Playwright", "TanStack Query"],
      githubUrl: "https://github.com/NasserCaixeta/Prospect-backend",
      liveUrl: "https://prospect-umber.vercel.app",
    },
    {
      slug: "calocount-backend",
      title: "CaloCount",
      description:
        "Aplicação full stack para controle de calorias, registro de refeições e análise de alimentos por imagem com IA.",
      longDescription:
        "Aplicação full stack para controle de calorias com registro de refeições, acompanhamento diário e análise de alimentos por imagem com IA. O projeto combina frontend, API REST, autenticação, banco de dados relacional e integrações para transformar registros alimentares em informações úteis para o usuário.",
      technologies: ["React", "Node.js", "TypeScript", "PostgreSQL", "FastAPI", "Google Gemini"],
      githubUrl: "https://github.com/NasserCaixeta/Calocount-Backend",
      featured: true,
    },
    {
      slug: "camelbox-financas",
      title: "Camelbox Finanças",
      description:
        "API backend para SaaS financeiro com autenticação, banco de dados, processamento de PDFs e extração de transações com IA.",
      longDescription:
        "API backend para um SaaS financeiro que processa extratos e faturas em PDF, extrai transações com IA, categoriza despesas e fornece dados estruturados para dashboards. A solução inclui autenticação JWT, persistência com SQLAlchemy, migrações com Alembic, prevenção de duplicidade e integração com Google Gemini.",
      technologies: ["Python", "FastAPI", "SQLAlchemy", "PostgreSQL", "Google Gemini", "JWT"],
      githubUrl: "https://github.com/NasserCaixeta/PI4-Backend",
      featured: true,
    },
    {
      slug: "gois-ticket",
      title: "Góis-Ticket",
      description:
        "Sistema full stack de chamados para equipes de TI, com acompanhamento de tickets e dashboard.",
      longDescription:
        "Sistema full stack de chamados para equipes de TI acompanharem solicitações, status e resolução de tickets. O projeto inclui interface web, backend, persistência em banco de dados e dashboard para dar mais visibilidade ao fluxo de atendimento.",
      technologies: ["React", "Node.js", "JavaScript", "MongoDB"],
      githubUrl: "https://github.com/NasserCaixeta/PI3-FrontEnd",
      featured: false,
    },
    {
      slug: "forte-asset-manager",
      title: "Gerenciador de Ativos Forte",
      description:
        "Sistema full stack para gestão de ativos de TI, funcionários e alocação de equipamentos.",
      longDescription:
        "Sistema full stack para o departamento de TI controlar notebooks, monitores e outros ativos, associando equipamentos a funcionários e identificando itens disponíveis. O projeto usa frontend em React, backend em Node.js, TypeScript e PostgreSQL para organizar processos internos e reduzir controle manual.",
      technologies: ["React", "TypeScript", "Node.js", "PostgreSQL"],
      githubUrl:
        "https://github.com/NasserCaixeta/desafio-full-stack-forte-tecnologias",
    },
    {
      slug: "crash-recovery",
      title: "Sistema de Recuperação de Falhas",
      description: "Sistema distribuído com monitoramento e tolerância a falhas.",
      longDescription:
        "Monitor central que recebe heartbeats de workers, detecta automaticamente falhas e redistribui tarefas para workers ativos. Simula cenários reais de microserviços com balanceamento dinâmico e computação em nuvem com tolerância a falhas.",
      technologies: ["JavaScript", "Node.js", "WebSockets", "Docker"],
      githubUrl: "https://github.com/NasserCaixeta/Crash-Recovery",
    },
    {
      slug: "org-scraper",
      title: "OrgScraper",
      description:
        "Ferramenta de web scraping para análise de empresas voltada para equipes de vendas.",
      longDescription:
        "Aplicação que realiza web scraping de sites de empresas e retorna uma análise completa sobre o que a empresa faz, seus serviços e informações relevantes para equipes de vendas prospectar clientes.",
      technologies: ["Python", "BeautifulSoup", "Flask", "React"],
      githubUrl: "https://github.com/NasserCaixeta/desafiobna",
    },
    {
      slug: "tutor-connect",
      title: "TutorConnect",
      description:
        "Plataforma de conexão entre professores e alunos para aulas particulares.",
      longDescription:
        "Site desenvolvido para conectar professores a alunos, facilitando o acesso direto aos professores através de um catálogo e permitindo a comunicação entre ambos para agendar aulas diretamente na plataforma.",
      technologies: ["React", "JavaScript", "Node.js", "MongoDB"],
      githubUrl: "https://github.com/NasserCaixeta/PI2-REACT",
    },
    {
      slug: "data-analysis-project",
      title: "Análise de Vagas de Pesquisa",
      description: "Projeto de análise de dados de vagas de pesquisas nacionais.",
      longDescription:
        "Análise completa de vagas de pesquisas nacionais baseada em diferentes métricas como idade, número de candidatos, gênero e outras variáveis demográficas. Visualizações interativas e insights estatísticos.",
      technologies: ["Python", "Pandas", "Jupyter Notebook", "Matplotlib"],
      githubUrl: "https://github.com/NasserCaixeta/Data-Analysis-Project",
    },
    {
      slug: "cv-nasser",
      title: "Portfólio Pessoal",
      description:
        "Meu portfólio profissional desenvolvido com Next.js, TypeScript e Tailwind CSS.",
      longDescription:
        "Site de portfólio pessoal criado para apresentar minhas habilidades, projetos e experiências profissionais. Desenvolvido com foco em performance, SEO e design moderno com tema escuro.",
      technologies: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"],
      githubUrl: "https://github.com/NasserCaixeta/CV-Nasser",
      liveUrl: "https://nassercaixeta.vercel.app",
    },
    {
      slug: "padaria-costao",
      title: "Site Padaria Costão",
      description: "Website institucional desenvolvido como freelancer.",
      longDescription:
        "Site institucional completo desenvolvido para uma padaria parceira. Projeto freelancer com foco em apresentação dos produtos, localização e informações de contato.",
      technologies: ["HTML", "CSS", "JavaScript"],
      githubUrl: "https://github.com/NasserCaixeta/ProjetoPadaria",
    },
    {
      slug: "fake-pinterest",
      title: "FakePinterest",
      description: "Clone do Pinterest com gerenciamento de coleções de imagens.",
      longDescription:
        "Aplicação web similar ao Pinterest que permite usuários criar e gerenciar coleções de imagens (pins) organizadas por categorias. Interface amigável para explorar, salvar e compartilhar imagens com experiência visual personalizada.",
      technologies: ["HTML", "CSS", "JavaScript", "Flask", "SQLite"],
      githubUrl: "https://github.com/NasserCaixeta/ProjetoFakePinterest",
    },
  ],
} as const;
