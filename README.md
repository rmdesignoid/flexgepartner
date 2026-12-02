# Flexge Partner Dashboard

Painel web para professores e gestores da Flexge, construído com React 19, TypeScript, vinext/Vite e o **Flexge Design System**.

## Design System: ponto de partida obrigatório

Toda nova interface e protótipo deve usar o **Flexge Design System** de
[`src/design-system/`](src/design-system/README.md). Seus componentes e tokens são
a fonte de verdade da UI. Comece por esse guia antes de criar ou alterar telas.
As regras para agentes estão em [`AGENTS.md`](AGENTS.md), com pontos de entrada
para Copilot, Cursor e Claude que remetem ao mesmo guia.

Para colaborar, crie uma branch, reutilize o núcleo e abra um pull request com as
validações do projeto. Ao clonar ou criar um fork, mantenha esses arquivos, o
núcleo, os assets em `public/design-system/`, as stories e os testes. Mudanças
compartilhadas devem voltar ao repositório de origem por PR; forks não recebem
atualizações automaticamente.

## Pré-requisitos

- Node.js `>=22.13.0`

## Comandos principais

```bash
npm install
npm run dev                  # Servidor local em http://localhost:3000 (catálogo em /design-system)
npm run storybook            # Storybook local em http://localhost:6006
npm run typecheck            # Verificação estrita de TypeScript
npm run lint                 # Validação ESLint
npm run test:design-system   # Testes do núcleo e paleta do Design System
npm run registry:validate    # Validação do registry de componentes
npm run build-storybook      # Build estático do Storybook
npm run build:vercel         # Build oficial de publicação no Vercel
```

## Arquitetura e dados

- `app/`: rotas App Router (`/` dashboard, `/design-system`, `/conversation/preview`, `/student/ai-conversation`, `/students/oral-production`, `/api/events`).
- `src/design-system/`: tokens (`palette.css`, `tokens.css`), componentes canônicos (`index.tsx`, `styles.css`, `motion.css`), catálogo e stories.
- `src/features/`: regras de negócio e composições de tela (`planner`, `lesson-plans`, `lesson-logs`, `teacher-hours`, `student-app`, `ai-conversation`).
- `db/` e `drizzle/`: esquema Drizzle e adaptadores Cloudflare D1 (HTTP para Vercel em `db/vercel-bindings.ts` e fallback local em memória em `db/local-bindings.ts`).

## Publicação

A publicação oficial é no **Vercel**, seguindo [`VERCEL.md`](VERCEL.md) com `npm run build:vercel` e validação das rotas com:

```bash
node --test tests/design-system-route.test.mjs tests/vercel-deployment.test.mjs
```
