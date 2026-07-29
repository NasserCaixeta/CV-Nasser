# Portfolio — Nasser Caixeta

Portfólio profissional de Nasser Caixeta, criado com Next.js e uma identidade visual inspirada em pixel art. O site apresenta perfil, stack, projetos e canais de contato em português e inglês.

## Tecnologias

- Next.js 16 e React 19
- TypeScript
- Tailwind CSS 4
- Framer Motion
- Vitest e Testing Library
- Playwright

## Funcionalidades

- Hero responsivo composto por camadas de pixel art
- Animações ambientais e interação durante a rolagem
- Piscada animada do personagem
- Seções de apresentação, stack, projetos e contato
- Páginas individuais de projetos
- Conteúdo localizado em português e inglês
- Chat do portfólio integrado à API da Groq
- Suporte a `prefers-reduced-motion`

## Estrutura principal

```text
src/
├── app/                    # Rotas, layouts, metadados e API
├── components/
│   ├── decorative/        # Cena e efeitos de pixel art
│   ├── layout/            # Header, footer e navegação
│   ├── sections/          # Seções da página inicial
│   ├── shared/            # Componentes compartilhados
│   └── ui/                # Componentes reutilizáveis
├── data/                   # Stack técnica
├── hooks/                  # Estado de animação e rolagem
├── i18n/                   # Configuração e conteúdo PT/EN
├── lib/                    # Estado e utilitários
├── test/                   # Configuração dos testes
└── types/                  # Tipos compartilhados

public/images/
├── pixel/                  # Assets otimizados da cena e animações
└── projects/               # Imagens dos projetos

design-assets/pixel/        # Fontes e intermediários editáveis
scripts/                    # Geração e validação dos assets
e2e/                        # Testes funcionais e auditorias visuais
```

O conteúdo textual e os projetos ficam em:

- `src/i18n/dictionaries/pt.ts`
- `src/i18n/dictionaries/en.ts`

A stack técnica fica em `src/data/stack.ts`.

## Configuração local

Requisitos:

- Node.js 20 ou superior
- npm

Instale as dependências:

```bash
npm install
```

Crie o arquivo de ambiente:

```bash
cp .env.example .env.local
```

Preencha `GROQ_API_KEY` para habilitar o chat e inicie o projeto:

```bash
npm run dev
```

A aplicação ficará disponível em `http://localhost:3000`.

## Scripts

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Gera a aplicação para produção |
| `npm run start` | Executa a build de produção |
| `npm run lint` | Executa o ESLint |
| `npm test` | Executa os testes unitários |
| `npm run test:e2e` | Executa os testes funcionais |
| `npm run test:hero-assets` | Valida os assets do hero |
| `npm run test:hero-visual` | Gera a auditoria visual do hero |
| `npm run build:responsive-panels` | Gera os painéis responsivos |
| `npm run build:motion-assets` | Gera os sprites animados |
| `npm run validate:motion-assets` | Valida os sprites |
| `npm run test:motion-visual` | Gera a auditoria visual das animações |

As imagens produzidas pelas auditorias visuais são temporárias e não fazem parte dos assets finais da aplicação.

## Rotas

- `/pt` — portfólio em português
- `/en` — portfólio em inglês
- `/[locale]/projects/[slug]` — detalhes de um projeto

As rotas sem idioma são direcionadas para o conteúdo padrão em português.

## Autor

**Nasser Caixeta**

- [GitHub](https://github.com/NasserCaixeta)
- [LinkedIn](https://www.linkedin.com/in/nasser-caixeta)
- nassercaixeta.profissional@gmail.com
