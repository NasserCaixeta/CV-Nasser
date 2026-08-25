export const pt = {
  metadata: {
    title: "Nasser Caixeta | Software Developer",
    description:
      "Desenvolvedor Full Stack focado em React, Python, Node.js, TypeScript, PostgreSQL e APIs REST.",
    keywords: [
      "Desenvolvedor Full Stack",
      "Software Developer",
      "Inteligência Artificial",
      "Engenharia de Dados",
      "Python",
      "Node.js",
      "React",
      "TypeScript",
      "Brasília",
    ],
    siteName: "Nasser Caixeta Portfolio",
  },
  navigation: [
    { label: "Sobre", href: "#about" },
    { label: "Projetos", href: "#projects" },
    { label: "Stack", href: "#stack" },
    { label: "Contato", href: "#contact" },
  ],
  personal: {
    name: "Nasser Caixeta",
    title: "Software Developer",
    subtitle:
      "Desenvolvedor Full Stack focado em React, Python, Node.js, TypeScript, PostgreSQL e APIs REST.",
    secondarySubtitle:
      "Crio aplicações web, sistemas internos, dashboards, automações e integrações com IA aplicada.",
    bio: [
      "Sou Desenvolvedor Full Stack e estudante de Ciência da Computação, com forte atuação em Python para APIs, automações e soluções com IA, além de React, TypeScript, Node.js, PostgreSQL e Next.js.",
      "Tenho experiência no desenvolvimento de produtos web, sistemas internos e dashboards que reduzem tarefas manuais e organizam processos. Meus projetos incluem plataformas de prospecção, histórico veicular, controle de calorias, gestão financeira e soluções com IA aplicada.",
      "Minha base em TI, dados e automação me ajuda a construir soluções práticas, conectando frontend, backend, banco de dados e integrações para resolver problemas reais.",
    ],
    email: "nassercaixeta.profissional@gmail.com",
    location: "Brasília, Distrito Federal, Brasil",
    linkedin: "https://www.linkedin.com/in/nasser-caixeta",
    github: "https://github.com/NasserCaixeta",
    highlights: [
      "React e Node.js",
      "Python e FastAPI",
      "APIs REST",
      "PostgreSQL e dados",
      "Automação e IA aplicada",
    ],
  },
  hero: {
    greeting: "Olá, eu sou",
    eyebrow: "Full Stack Developer",
    projectsButton: "Ver projetos",
    contactButton: "Entrar em contato",
    scrollHint: "Scroll para explorar",
    sceneAriaLabel: "Cena pixel-art de desenvolvimento",
    sideLinks: [
      { label: "Sobre", href: "#about" },
      { label: "Habilidades", href: "#stack" },
      { label: "Projetos", href: "#projects" },
    ],
  },
  social: {
    github: {
      title: "Conheça meu GitHub",
      description: "Projetos, código e experimentos",
    },
    linkedin: {
      title: "Conecte-se no LinkedIn",
      description: "Experiência e trajetória profissional",
    },
  },
  about: {
    title: "Sobre mim",
    headline: "Engenharia com visão do produto inteiro.",
  },
  stack: {
    title: "Minha Stack",
    subtitle:
      "Tecnologias que uso para construir APIs, interfaces web, automações e soluções com dados.",
    categories: [
      { key: "frontend", title: "Frontend" },
      { key: "backend", title: "Backend" },
      { key: "tools", title: "Ferramentas" },
    ],
  },
  projectsSection: {
    title: "Projetos",
    headline:
      "Soluções completas construídas para transformar desafios reais em produtos digitais.",
    featuredTitle: "Projetos em destaque",
    otherTitle: "Outros projetos",
    githubCta: "Explorar mais no GitHub",
  },
  accessibility: {
    skipToContent: "Pular para o conteúdo",
  },
  loading: {
    ariaLabel: "Carregando portfólio",
    label: "Carregando",
  },
  notFoundPage: {
    title: "Página não encontrada",
    description: "Esta área do portfólio não existe ou foi movida.",
    backHome: "Voltar ao início",
  },
  errorPage: {
    title: "Algo saiu do caminho",
    description: "Não foi possível carregar esta área agora.",
    retry: "Tentar novamente",
    backHome: "Voltar ao início",
  },
  contact: {
    title: "Vamos trabalhar juntos?",
    subtitle:
      "Estou aberto a oportunidades para criar produtos com React, Python, FastAPI, Node.js, TypeScript, dashboards, automação e IA aplicada.",
    connect: "Conecte-se comigo",
  },
  header: {
    connect: "Conecte-se",
    menuAriaLabel: "Alternar menu",
  },
  footer: {
    separator: ",",
  },
  scrollToTop: {
    ariaLabel: "Voltar ao topo",
  },
  projectCard: {
    featured: "Destaque",
    githubAriaLabel: "Ver no GitHub",
    demoAriaLabel: "Ver demo",
    details: "Ver detalhes →",
  },
  projectPage: {
    notFound: "Projeto não encontrado",
    backToProjects: "Voltar para projetos",
    githubButton: "Ver no GitHub",
    demoButton: "Ver Demo",
  },
  projects: [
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
      image: "/images/projects/nota-tecnica.webp",
      imageAlt: "Página inicial da plataforma Nota Técnica",
      featured: true,
    },
    {
      slug: "calocount-backend",
      title: "CaloCount",
      description:
        "Assistente alimentar que registra refeições, acompanha calorias e reconhece alimentos por imagem com inteligência artificial.",
      longDescription:
        "O CaloCount simplifica o acompanhamento alimentar ao reunir refeições, metas e consumo diário em uma experiência clara. A análise de imagens com IA ajuda a identificar alimentos e transforma registros cotidianos em informações úteis para decisões mais conscientes. A aplicação combina uma interface em React com autenticação, PostgreSQL e uma API em Python com FastAPI.",
      technologies: ["React", "TypeScript", "Python", "PostgreSQL", "FastAPI", "Google Gemini"],
      githubUrl: "https://github.com/NasserCaixeta/Calocount-Backend",
      image: "/images/projects/calocount.webp",
      imageAlt: "Dashboard da aplicação CaloCount",
      featured: true,
    },
    {
      slug: "camelbox-financas",
      title: "Camelbox Finanças",
      description:
        "Plataforma financeira que transforma extratos e faturas em organização automática de gastos, categorias e indicadores visuais.",
      longDescription:
        "A Camelbox Finanças reduz o trabalho de organizar gastos manualmente: o usuário envia extratos ou faturas em PDF, a plataforma extrai e categoriza transações com IA e apresenta os resultados em dashboards. A solução oferece autenticação, assinaturas e processamento em segundo plano, com uma API em Python e FastAPI apoiada por PostgreSQL, Celery e Redis.",
      technologies: ["React", "Python", "FastAPI", "PostgreSQL", "Celery", "Redis", "Google Gemini"],
      githubUrl: "https://github.com/NasserCaixeta/PI4-Backend",
      image: "/images/projects/camelbox-financas.webp",
      imageAlt: "Página inicial da plataforma Camelbox Finanças",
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
      slug: "air-piano",
      title: "Air Piano",
      description:
        "Instrumento de visão computacional que interpreta gestos das mãos pela webcam e os transforma em notas polifônicas em tempo real.",
      longDescription:
        "O Air Piano é uma aplicação de visão computacional executada inteiramente no navegador. A webcam captura os movimentos sem enviar imagens para um servidor, e o MediaPipe identifica os 21 pontos de cada mão. Estabilização de movimento, calibração, histerese e máquinas de estado independentes interpretam cada dedo e convertem os gestos em eventos musicais. O áudio é produzido com Tone.js, e a arquitetura separa visão, gestos, mapeamento musical, síntese e renderização em Canvas. Testes automatizados cobrem jitter, perda de rastreamento, múltiplas mãos, paginação do teclado e controle das notas.",
      technologies: ["Visão Computacional", "TypeScript", "MediaPipe", "Tone.js", "Canvas API", "Vitest"],
      githubUrl: "https://github.com/NasserCaixeta/Virtual_Piano",
    },
    {
      slug: "feira-no-ponto",
      title: "Feira no Ponto",
      description:
        "Aplicativo mobile que reúne controle de estoque, registro de vendas e relatórios para pequenos comerciantes.",
      longDescription:
        "O Feira no Ponto organiza a operação diária de pequenos comerciantes em um aplicativo mobile. Usuários autenticados podem cadastrar e editar produtos, acompanhar o estoque, registrar vendas e consultar relatórios. A aplicação foi construída com React Native e Expo, utiliza navegação nativa e integra Firebase Authentication e Firestore para identidade e persistência dos dados.",
      technologies: ["React Native", "Expo", "JavaScript", "Firebase", "Firestore"],
      githubUrl: "https://github.com/NasserCaixeta/PI3-FrontEnd",
    },
    {
      slug: "advocacia-pedro-ribeiro",
      title: "Pedro Ribeiro Advocacia",
      description:
        "Presença digital para advocacia empresarial e contratual, preparada para informar, gerar confiança e converter visitas em contatos.",
      longDescription:
        "O site apresenta serviços jurídicos com clareza, fortalece a autoridade do escritório por meio de artigos e conduz potenciais clientes ao contato direto. A equipe edita o conteúdo por um painel integrado com Sanity CMS, sem depender de alterações no código, e conta com integração segura ao WhatsApp, interface responsiva e publicação na Vercel.",
      technologies: ["Next.js", "TypeScript", "Tailwind CSS", "Sanity CMS", "Vitest", "Vercel"],
      githubUrl: "https://github.com/NasserCaixeta/Projeto-Advocacia-PedroSilva",
      liveUrl: "https://projeto-advocacia-pedro-silva.vercel.app",
    },
    {
      slug: "barba-rock",
      title: "Barba & Rock",
      description:
        "Experiência digital para barbearia que combina identidade editorial, catálogo de serviços e agendamento demonstrativo.",
      longDescription:
        "Barba & Rock é uma landing page conceitual com linguagem visual inspirada em pôsteres de shows. A experiência inclui navegação responsiva, menu móvel, catálogo de serviços, apresentação da equipe, avaliações, parallax e um fluxo demonstrativo de agendamento com serviço e profissional pré-selecionados. A interface respeita preferências de movimento reduzido e é validada por testes de componentes e testes E2E em diferentes tamanhos de tela.",
      technologies: ["React", "Vite", "JavaScript", "Vitest", "Playwright"],
      githubUrl: "https://github.com/NasserCaixeta/template-barbearia",
      liveUrl: "https://template-barbearia-umber.vercel.app",
    },
    {
      slug: "gois-ticket",
      title: "Góis-Ticket",
      description:
        "Protótipo de central de chamados com autenticação, dashboard, perfil e acompanhamento de solicitações.",
      longDescription:
        "O Góis-Ticket explora a experiência de uma central de suporte em uma interface web. O protótipo reúne telas de login, cadastro, dashboard, perfil e chamados do usuário, organizadas com rotas próprias e componentes React. O projeto demonstra a evolução de uma primeira versão em HTML e CSS para uma aplicação de página única construída com React Router e Vite.",
      technologies: ["React", "JavaScript", "React Router", "Vite"],
      githubUrl: "https://github.com/NasserCaixeta/PI2-REACT",
    },
    {
      slug: "forte-asset-manager",
      title: "Gerenciador de Ativos Forte",
      description:
        "Controle de ativos que mostra onde cada equipamento está, quem o utiliza e quais itens continuam disponíveis.",
      longDescription:
        "O Gerenciador de Ativos Forte dá ao departamento de TI uma visão centralizada de notebooks, monitores e outros equipamentos. A equipe associa ativos a funcionários, identifica itens disponíveis e reduz planilhas e controles manuais. A solução utiliza React, Node.js, TypeScript e PostgreSQL.",
      technologies: ["React", "TypeScript", "Node.js", "PostgreSQL"],
      githubUrl:
        "https://github.com/NasserCaixeta/desafio-full-stack-forte-tecnologias",
    },
    {
      slug: "crash-recovery",
      title: "Sistema de Recuperação de Falhas",
      description: "Infraestrutura resiliente que detecta falhas automaticamente e mantém tarefas em execução mesmo quando um worker sai do ar.",
      longDescription:
        "A solução monitora continuamente os workers, identifica interrupções por meio de heartbeats e redistribui tarefas para instâncias ativas. O fluxo demonstra como serviços distribuídos podem manter disponibilidade e equilíbrio de carga mesmo diante de falhas.",
      technologies: ["JavaScript", "Node.js", "WebSockets", "Docker"],
      githubUrl: "https://github.com/NasserCaixeta/Crash-Recovery",
    },
    {
      slug: "org-scraper",
      title: "OrgScraper",
      description:
        "Pesquisa automatizada que transforma sites de empresas em informações úteis para equipes comerciais abordarem leads melhor preparados.",
      longDescription:
        "O OrgScraper visita sites de empresas, reúne informações sobre atuação e serviços e entrega uma análise pronta para prospecção. Com Python, BeautifulSoup e Flask, a ferramenta reduz o tempo de pesquisa manual e ajuda equipes comerciais a chegarem a cada conversa com mais contexto.",
      technologies: ["Python", "BeautifulSoup", "Flask", "React"],
      githubUrl: "https://github.com/NasserCaixeta/desafiobna",
    },
    {
      slug: "data-analysis-project",
      title: "Análise de Vagas de Pesquisa",
      description: "Análise visual que transforma dados nacionais de vagas de pesquisa em recortes demográficos e indicadores comparáveis.",
      longDescription:
        "A análise organiza vagas de pesquisa nacionais por idade, gênero, número de candidatos e outras variáveis demográficas. Com Python, Pandas e visualizações estatísticas, os dados brutos se tornam comparações e insights mais fáceis de interpretar.",
      technologies: ["Python", "Pandas", "Jupyter Notebook", "Matplotlib"],
      githubUrl: "https://github.com/NasserCaixeta/Data-Analysis-Project",
    },
    {
      slug: "cv-nasser",
      title: "Portfólio Pessoal",
      description:
        "Experiência interativa que apresenta minha trajetória, meus produtos e a forma como transformo problemas em software.",
      longDescription:
        "Este portfólio organiza projetos, competências e experiências em uma narrativa visual própria, com pixel art e interações responsivas. A experiência foi construída para carregar rápido, funcionar bem em diferentes telas e facilitar a descoberta do meu trabalho.",
      technologies: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"],
      githubUrl: "https://github.com/NasserCaixeta/CV-Nasser",
      liveUrl: "https://nassercaixeta.vercel.app",
    },
    {
      slug: "padaria-costao",
      title: "Site Padaria Costão",
      description: "Vitrine digital para apresentar produtos, localização e canais de contato de uma padaria local.",
      longDescription:
        "A Padaria Costão ganhou uma presença online simples e direta para divulgar seus produtos, ajudar clientes a encontrar a loja e facilitar o contato. A entrega freelancer priorizou navegação acessível e informações essenciais para o público local.",
      technologies: ["HTML", "CSS", "JavaScript"],
      githubUrl: "https://github.com/NasserCaixeta/ProjetoPadaria",
    },
    {
      slug: "fake-pinterest",
      title: "FakePinterest",
      description: "Galeria social para descobrir, salvar e organizar imagens em coleções pessoais.",
      longDescription:
        "A aplicação permite criar coleções visuais, organizar pins por categorias e explorar imagens em uma experiência personalizada. Contas de usuário e persistência em SQLite mantêm cada acervo disponível e organizado.",
      technologies: ["HTML", "CSS", "JavaScript", "Python", "Flask", "SQLite"],
      githubUrl: "https://github.com/NasserCaixeta/ProjetoFakePinterest",
    },
  ],
} as const;
