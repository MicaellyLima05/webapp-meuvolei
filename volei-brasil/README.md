# Vôlei Brasil & Mundo

Front estático (`public/`) + funções serverless na Vercel (`api/`, `lib/`). Sem build.

## Como funciona
- `GET /api/jogos` e `GET /api/classificacao`: usam a **API-Sports Volleyball** (`lib/sports.js`) com cache (Redis + CDN). Sem chave ou em caso de erro, caem em `data/jogos.json` e `data/classificacao.json` (manuais).
- O **canal de TV não vem da API**: o padrão por liga está em `lib/config.js`; exceções em `data/tv-overrides.json` (`{"data":"2026-12-04","time":"Osasco","tv":"ge tv"}`).
- **Ranking FIVB** e textos de VNL/Copa 2027 são manuais (`data/classificacao.json`); não achei API para o ranking FIVB.
- Push: o front assina (`/api/push/subscribe`) e guarda no Redis jogos escolhidos e grupos (Brasil/Itália). `GET /api/cron/notify` (protegido por `CRON_SECRET`) envia o aviso a jogos que começam em até 5min30, uma vez por jogo.

## Setup
1. `npm i` e `npm run vapid` (copie as chaves para o `.env`).
2. Crie a chave em dashboard.api-sports.io (plano grátis: 100 req/dia) e rode `npm run discover` para achar os IDs/temporadas das ligas. Preencha o `.env` (veja `.env.example`).
3. Vercel: importe o repo, adicione o **Upstash Redis** pelo Marketplace e as variáveis do `.env`.
4. **Agendador** (a cada 5 min chamar `/api/cron/notify` com `Authorization: Bearer $CRON_SECRET`):
   - Vercel **Pro**: acrescente em `vercel.json` `"crons":[{"path":"/api/cron/notify","schedule":"*/5 * * * *"}]` (no Hobby só roda 1x/dia e o deploy falha).
   - Grátis: `.github/workflows/notify.yml` (secrets `SITE_URL`, `CRON_SECRET`; o GitHub pode atrasar) ou cron-job.org (mais pontual).

## Pontos para verificar
- Não consegui testar com chave real: confirme com `npm run discover` se as ligas (Superliga Feminina, LVF A1, VNL, Copa) existem na API e o formato de `games`/`standings` em `lib/sports.js`.
- Plano grátis: `CACHE_SECONDS=3600` mantém ~100 req/dia com 4 ligas; VNL/Copa só são consultadas na janela definida em `lib/config.js`.
- Ícone das notificações: Android prefere PNG; troque `icon.svg` por PNG 192/512 em `public/` e no `sw.js`/manifest.
- iPhone: push só funciona com o app instalado na tela inicial (iOS 16.4+).
