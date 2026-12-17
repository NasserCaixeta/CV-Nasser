# Portfólio — Nasser Caixeta

Portfólio de **Nasser Caixeta**, engenheiro de IA e desenvolvedor full stack. O site é uma cidade cyberpunk em 3D, renderizada em tempo real com three.js: ao rolar a página, a câmera percorre a avenida acompanhando um personagem animado, enquanto as seções (sobre, projetos, stack e contato) aparecem sobre a cena.

**Site:** [nassercaixeta.dev](https://www.nassercaixeta.dev)

## Destaques

- **Cidade 3D em tempo real** com three.js: iluminação neon, chuva, vapor, veículos voando, letreiro NASSER.AI e pós-processamento (contorno estilo ink, bloom, color grading e FXAA).
- **Personagem animado** (rig do Mixamo) que alterna entre idle e caminhada conforme a velocidade da rolagem.
- **Câmera coreografada pela rolagem**, com barra de progresso no topo.
- **Chat com IA** que responde perguntas sobre o perfil e os projetos, via API da Groq.
- **Bilíngue** (português e inglês) com rotas `/pt` e `/en`.
- **Página de detalhes** para cada projeto, gerada estaticamente.
- **Responsivo**, testado em celulares de 360 a 412 px em pé e deitado.
- **Resolução adaptativa**: renderiza em até 2x e reduz sozinho em GPUs mais fracas para manter a fluidez.
- **Fallback estático**: sem WebGL, ou se a cena falhar, o site mostra uma imagem da cidade e todo o conteúdo continua acessível. Também respeita `prefers-reduced-motion`.

## Tecnologias

| Área | Ferramentas |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| 3D | three.js (GLTFLoader + Draco, AnimationMixer, EffectComposer) |
| Estilo | Tailwind CSS 4 e CSS global com tokens do tema cyberpunk |
| IA | Groq (chat do portfólio) |
| Ícones | Lucide React, Devicon e Simple Icons |
| Qualidade | ESLint, TypeScript strict |
| Deploy | Vercel |

Os modelos 3D foram preparados no Blender (redução de polígonos, bake de texturas e compressão Draco), e o personagem foi riggado no Mixamo.

## Estrutura

```text
public/
├── city/
│   ├── city.glb           # cena da cidade
│   ├── character.glb      # personagem com animações idle e walk
│   ├── draco/             # decoder Draco
│   └── fallback.webp      # imagem usada sem WebGL
├── files/curriculo.pdf
└── images/

src/
├── app/
│   ├── [locale]/
│   │   ├── layout.tsx             # layout por idioma, fontes e metadados
│   │   ├── page.tsx               # página inicial
│   │   └── projects/[slug]/page.tsx
│   ├── api/chat/route.ts          # endpoint do chat (Groq)
│   └── globals.css
├── components/
│   ├── city/                      # cena 3D
│   │   ├── scene.ts               # renderer, loop, resize e qualidade adaptativa
│   │   ├── city.ts                # carrega e prepara a cidade
│   │   ├── hero.ts                # personagem e animações
│   │   ├── choreography.ts        # trajetória da câmera pela rolagem
│   │   ├── postprocessing.ts      # ink, bloom, grade e FXAA
│   │   ├── environment.ts, effects.ts, sign.ts, constants.ts
│   │   └── CityBackground*.tsx    # montagem no React, progresso e fallback
│   ├── layout/                    # Header, ScrollProgress, ScrollHint
│   ├── sections/                  # Hero, About, Projects, Stack, Contact
│   ├── shared/                    # PortfolioChat, LanguageSwitcher
│   └── ui/TechIcon.tsx
├── data/stack.ts                  # tecnologias por categoria
├── i18n/
│   ├── config.ts                  # idiomas suportados
│   └── dictionaries/{pt,en}.ts    # textos e projetos
├── lib/
└── types/
```

## Como editar o conteúdo

- **Textos e projetos:** `src/i18n/dictionaries/pt.ts` e `en.ts`. Cada projeto tem `slug`, `title`, `description`, `longDescription`, `technologies`, `githubUrl` e `liveUrl` opcionais e `featured`. A página `/[locale]/projects/[slug]` é gerada a partir dessa lista.
- **Stack:** `src/data/stack.ts`. As categorias são `ai`, `tools`, `backend`, `cloud` e `interface`, e os títulos de cada uma ficam nos dicionários. Os ícones estão em `src/components/ui/TechIcon.tsx`.
- **Contexto do chat:** o texto que descreve o perfil para a IA fica em `src/app/api/chat/route.ts`.

## Rodando localmente

Requisitos: **Node.js 20+** e npm.

```bash
git clone https://github.com/NasserCaixeta/CV-Nasser.git
cd CV-Nasser
npm install
cp .env.example .env.local   # preencha GROQ_API_KEY para usar o chat
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000). A raiz redireciona para `/pt`.

### Variáveis de ambiente

| Variável | Uso |
| --- | --- |
| `GROQ_API_KEY` | Chave da API da Groq, usada pelo chat em `/api/chat`. Sem ela, o restante do site funciona normalmente. |

### Scripts

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run start` | Executa a build de produção |
| `npm run lint` | ESLint |

## Deploy

O deploy é feito na **Vercel**, a partir da raiz do repositório, com os comandos padrão do Next.js. Configure `GROQ_API_KEY` nas variáveis de ambiente do projeto na Vercel. Cada pull request gera um deploy de preview.

## Projetos no portfólio

Sócio Digital · checa-ai · Nota Técnica · Prospect · CaloCount · Camelbox Finanças · Góis-Ticket · Gerenciador de Ativos Forte · Sistema de Recuperação de Falhas · OrgScraper · TutorConnect · Análise de Vagas de Pesquisa · Portfólio Pessoal · Site Padaria Costão · FakePinterest

## Créditos dos assets 3D

Modelos (CC BY 4.0, Sketchfab): "Classic Muscle car" por Lexyc16 · "Derby car. Free" por FelikinRuslan · "Wyvern concept car - FREE" por NETRUNNER_pl · "Zhiguli Soviet Cars" por spacelynxcanfly · "Cyberpunk skyscraper" por Artemis26 · "G1 Cyberpunk Building" por alexinsouratselou · "Asian Shop Pack Free Gameready" e "Asian Shop 1" por abhayexe · "Japanese neon sign set" por ydvisual. Texturas CC0: ambientCG e Poly Haven. Animações: Mixamo.

## Autor

**Nasser Caixeta**

- GitHub: [NasserCaixeta](https://github.com/NasserCaixeta)
- LinkedIn: [nasser-caixeta](https://www.linkedin.com/in/nasser-caixeta)
- Email: nassercaixeta.profissional@gmail.com

## Licença

Projeto de uso pessoal e profissional como portfólio de Nasser Caixeta. Os assets 3D de terceiros seguem as licenças indicadas nos créditos.
