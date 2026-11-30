// Roda no build da Vercel (npm run build): grava um retrato dos jogos/tabelas em public/data/,
// que o app guarda no aparelho e mostra na hora, antes mesmo da API responder.
import fs from 'node:fs';
import { getGames, getStandings } from '../lib/sports.js';
fs.mkdirSync('public/data', { recursive: true });
const salva = async (arquivo, f, vazio) => {
  let v = vazio;
  try { v = await f(); } catch (e) { console.error(`[snapshot] ${arquivo}:`, e.message); }
  fs.writeFileSync(`public/data/${arquivo}`, JSON.stringify(v));
  console.log('[snapshot] ok', arquivo);
};
await salva('jogos.json', async () => ({ atualizado: Date.now(), jogos: await getGames() }), { atualizado: Date.now(), jogos: [] });
await salva('classificacao.json', getStandings, {});
process.exit(0);
