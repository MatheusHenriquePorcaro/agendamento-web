# Front-end (React + Vite)

Painel do dono e página pública de agendamento. Funciona com o backend Spring Boot (pasta `marcai`).

## Rodar no seu computador

1. Instale o **Node.js LTS** (nodejs.org) — confira com `node -v` (versão 20 ou maior).
2. Com o backend rodando (porta 8080):
   ```
   npm install
   npm run dev
   ```
3. Abra http://localhost:3000

Em desenvolvimento, o Vite encaminha `/api` para `localhost:8080` (arquivo `vite.config.js`), então não há problema de CORS.

## Telas

| Rota | Quem | O que é |
|---|---|---|
| `/login`, `/register` | público | entrar / criar conta (14 dias grátis) |
| `/forgot-password`, `/reset-password` | público | recuperar senha |
| `/b/<slug>` | **cliente final** | página pública para agendar (o link aparece no topo da Agenda) |
| `/` | logado | agenda por período, cancelamento, link para copiar |
| `/services`, `/professionals`, `/time-off`, `/settings` | dono | serviços, profissionais, folgas/feriados, expediente e plano |

## Identidade visual

Tema de barbearia: azul-marinho, vermelho de barber pole e fundo azulejo; Barlow Condensed (títulos, horários, preços) e Albert Sans (textos).
Todas as cores e fontes estão como variáveis no topo de `src/styles.css`; para repaginar para outro tipo de negócio, comece por lá.
As fontes vêm do Google Fonts (`index.html`). Para não depender de terceiros (e de questões de privacidade/LGPD), dá para hospedar as fontes no próprio projeto.

## Trocar o nome do produto

Edite `BRAND_NAME` em `src/config.js`. Também mude o `<title>` em `index.html`.

## Publicar (produção)

1. `npm run build` gera a pasta `dist`.
2. Hospede em Vercel, Netlify ou Cloudflare Pages (já há `vercel.json` e `public/_redirects` para as rotas funcionarem ao recarregar a página).
3. Defina a variável `VITE_API_URL` com o endereço da API (ex.: `https://api.seudominio.com.br`).
4. No backend, coloque o endereço do front em `CORS_ORIGINS` e `APP_BASE_URL`.

## Segurança

- O token de login fica em `sessionStorage` (apaga ao fechar a aba) e vale 60 minutos.
- O React escapa todo texto exibido; não há `dangerouslySetInnerHTML`.
- Para endurecer em produção: configure no host os headers `Content-Security-Policy`, `X-Content-Type-Options` e `Referrer-Policy`.

## GitHub

1. Rode `npm install` uma vez: isso cria o `package-lock.json`, que **deve ir para o Git** (o CI usa `npm ci`, que exige esse arquivo).
2. Crie um repositório **privado e vazio** no GitHub e faça: `git init -b main`, `git add .`, `git status` (não pode aparecer `node_modules` nem `.env`), `git commit -m "Versão inicial"`, `git remote add origin <URL>`, `git push -u origin main`.
3. Aba **Actions**: o CI compila o projeto a cada push.
