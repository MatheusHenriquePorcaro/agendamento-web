# Marcai — painel e página de agendamento

![CI](https://github.com/MatheusHenriquePorcaro/agendamento-web/actions/workflows/ci.yml/badge.svg)

Front-end do sistema de agendamento online: o **painel** para o dono do estabelecimento e a **página pública** que o cliente final usa, principalmente no celular. A API está em [agendamento-backend](https://github.com/MatheusHenriquePorcaro/agendamento-backend).

Projeto de portfólio, com tema de barbearia.

<!--
## Telas

Coloque as imagens em docs/screenshots/ e remova as marcas de comentário desta seção.

![Agenda do dono](docs/screenshots/agenda.png)
![Página de agendamento do cliente](docs/screenshots/agendamento.png)
![Serviços](docs/screenshots/servicos.png)
-->

## O que tem

| Rota | Quem usa | O que é |
|---|---|---|
| `/b/<slug>` | cliente final | escolhe serviço, profissional, dia e horário, e recebe o cartão de horário confirmado |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | público | entrada, cadastro e recuperação de senha |
| `/` | dono e equipe | agenda por período e link de agendamento para copiar |
| `/services`, `/professionals`, `/time-off`, `/settings` | dono | serviços, equipe, folgas e feriados, expediente e plano |

## Destaques

- **Cartão de horário:** na página do cliente, um cartão vai se preenchendo conforme ele escolhe, e recebe um carimbo ao confirmar. O horário também pode ser salvo no calendário do celular (arquivo `.ics`).
- **Pensado para celular:** faixa de dias rolável, horários agrupados por período e barra de abas na parte de baixo do painel.
- **Identidade própria:** poste de barbearia como logo, tabela de preços com pontilhado e tipografia de letreiro (Barlow Condensed e Albert Sans). Cores e fontes ficam como variáveis no topo de `src/styles.css`.
- **Acessível:** foco visível no teclado, contraste adequado e respeito a `prefers-reduced-motion`.

## Stack

React 18, React Router 6 e Vite 5, em JavaScript puro, sem biblioteca de UI. Tudo é estilizado com CSS próprio.

## Como rodar

Requisitos: Node.js 20 ou maior e o backend rodando na porta 8080.

```bash
npm install
npm run dev      # http://localhost:3000
```

Em desenvolvimento, o Vite encaminha `/api` para `localhost:8080` (`vite.config.js`), então não há problema de CORS.

## Publicar

1. `npm run build` gera a pasta `dist`.
2. Hospede em Vercel, Netlify ou Cloudflare Pages. Já existem `vercel.json` e `public/_redirects` para as rotas funcionarem ao recarregar a página.
3. Defina `VITE_API_URL` com o endereço da API e, no backend, coloque o endereço do front em `CORS_ORIGINS` e `APP_BASE_URL`.

Para trocar o nome do produto, edite `BRAND_NAME` em `src/config.js`.

## Segurança

O token de login fica em `sessionStorage` e vale 60 minutos. O React escapa todo texto exibido e não há `dangerouslySetInnerHTML`. Em produção, configure no host os headers `Content-Security-Policy`, `X-Content-Type-Options` e `Referrer-Policy`.

## Autor

Matheus Henrique Porcaro
