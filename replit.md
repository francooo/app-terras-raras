# TerrasRaras BR

App mobile de referência sobre elementos de terras raras e minerais estratégicos do Brasil — unindo conteúdo científico, dados de mercado e investimentos com IA via GROQ API.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — rodar o servidor API (porta 5000)
- `pnpm run typecheck` — typecheck completo
- `pnpm run build` — build de todos os pacotes
- Expo app: use o QR Code do Replit para abrir no Expo Go

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: Expo (React Native) + Expo Router
- API: Express 5
- DB: PostgreSQL + Drizzle ORM (pronto para NEON)
- IA: GROQ API (llama3-70b-8192)
- Estado: React Query + AsyncStorage + React Context
- Fonts: Poppins (títulos) + Inter (corpo)

## Where things live

- `artifacts/mobile/` — app Expo/React Native
- `artifacts/mobile/app/(tabs)/` — 5 telas principais (Home, Elementos, Mercado, IA, Portfólio)
- `artifacts/mobile/app/element/[id].tsx` — detalhe do elemento (3 abas: Sobre, IA, Investimentos)
- `artifacts/mobile/app/investment/[id].tsx` — detalhe do ativo
- `artifacts/mobile/app/news.tsx` — feed de notícias completo
- `artifacts/mobile/data/` — dados mock (elements.ts, investments.ts, news.ts)
- `artifacts/mobile/services/groqService.ts` — integração GROQ API com fallback mock
- `artifacts/mobile/contexts/AppContext.tsx` — favoritos e portfólio (AsyncStorage)
- `artifacts/mobile/components/` — componentes reutilizáveis
- `artifacts/api-server/` — servidor Express

## Environment Variables

- `EXPO_PUBLIC_GROQ_API_KEY` — chave da GROQ API (opcional; usa mock quando ausente)
- `EXPO_PUBLIC_DATABASE_URL` — URL do banco NEON (para uso futuro)
- `DATABASE_URL` — Postgres connection string (servidor)

## Architecture decisions

- Dados mock embutidos nos arquivos `data/` para funcionar sem chaves externas
- GROQ Service detecta automaticamente se a chave está presente e faz fallback inteligente
- AsyncStorage usado para persistência local (favoritos, portfólio) sem backend
- Navegação file-based com Expo Router (como Next.js)
- 20 elementos: 17 terras raras + 3 estratégicos (Nb, Li, Co, Mn)

## Product

TerrasRaras BR é a principal referência brasileira sobre elementos de terras raras:
- **Home**: Banner carousel, elementos em destaque, mercado ao vivo, últimas notícias
- **Elementos**: Grid com busca e filtro por categoria, cards com cores da tabela periódica
- **Detalhe Elemento**: Info científica, mapa de estados, análise por IA, investimentos relacionados
- **Mercado**: Lista de ações, ETFs e projetos com variação de preço
- **IA (Chat)**: Assistente GROQ com streaming, sugestões rápidas, histórico de sessão
- **Portfólio**: Elementos favoritos + ativos salvos com AsyncStorage

## User preferences

- Stack: Expo (React Native), não Flutter — adaptado para o ambiente Replit
- Dados mock funcionam sem chaves externas
- IA usa respostas simuladas ricas em português quando GROQ_API_KEY não está configurada

## Gotchas

- Sempre definir `EXPO_PUBLIC_GROQ_API_KEY` no painel de Secrets para ativar a IA real
- NEON database integration está pronto para implementar em `services/neonService.ts`
- Reiniciar o workflow Expo apenas quando mudar dependências (HMR cuida do resto)

## Pointers

- Ver skill `pnpm-workspace` para estrutura do workspace
- Ver skill `expo` para boas práticas de desenvolvimento mobile
