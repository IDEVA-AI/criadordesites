# Criador de Sites – Deploy na Vercel

Este projeto está configurado para publicar o frontend (Vite/React) na Vercel e encaminhar chamadas de API (`/api/*`) para um backend externo.

## Estrutura de build

- Comando de build: `npm run build`
- Diretório de saída: `dist/public`
- Arquivo de configuração: `vercel.json` (inclui rewrite de `/api/*`)

## Requisitos do backend

Hospede o backend (Express) em um provedor compatível com processos Node contínuos (Render, Railway, Fly, ECS, etc.). Configure as variáveis:

- `NODE_ENV=production`
- `PORT` (ex.: `8080`)
- `JWT_SECRET`
- `ADMIN_ENCRYPTION_KEY`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE`
- `DATABASE_URL`
- opcionais: `SUPABASE_ANON_KEY`, `PUBLIC_OBJECT_SEARCH_PATHS`, `PRIVATE_OBJECT_DIR`, `SUPABASE_DB`

O backend define cookie `token` com `httpOnly`, `secure` (em produção) e `sameSite=lax`. Com o rewrite da Vercel, o cookie permanece same-origin para o site do frontend.

## Configuração da Vercel

1. Conecte seu repositório GitHub à Vercel.
2. Nas Project Settings, confirme:
   - Build Command: `npm run build`
   - Output Directory: `dist/public`
3. No arquivo `vercel.json`, substitua `https://<BACKEND_BASE_URL>` pela URL pública do backend (sem `/api` ao final).
4. Deploy: a Vercel executará o build e publicará automaticamente em cada push.

### Alternativa: usar `VITE_API_BASE_URL`

O cliente agora suporta `VITE_API_BASE_URL` opcional. Se você preferir não usar rewrites:

- Defina `VITE_API_BASE_URL` nas variáveis do projeto na Vercel (ex.: `https://api.seudominio.com`).
- As chamadas a `/api/*` serão prefixadas com esse valor.
- Observação: neste modo, as requisições ficam cross-origin; garanta CORS no backend.

## Desenvolvimento local

```bash
npm install
npm run dev
```

## Build local

```bash
npm run build
ls -la dist/public
```

`dist/public` deve conter os arquivos estáticos gerados pelo Vite.

## Observações

- A Vercel não executa servidores Node contínuos; use um provedor externo para o backend (ou reescreva para Serverless/Edge Functions).
- Mantenha seu `.env` fora do versionamento. Use `.env.example` como referência.