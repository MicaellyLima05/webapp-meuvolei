// Roda no build da Vercel (npm run build): grava um retrato dos dados em public/data/,
// que o app guarda no aparelho e mostra na hora, antes mesmo da API responder.
// Nunca derruba o deploy: se algo falhar, grava arquivos vazios e o app usa a API normalmente.
import fs from 'node:fs';
fs.mkdirSync('public/data', { recursive: true });
let mod = null, jogos = [], tabelas = {};
try { mod = await import('../lib/sports.js'); } catch (e) { console.error('[snapshot] não carregou lib/sports.js:', e.message); }
if (mod) {
  try { jogos = await mod.getGames(); } catch (e) { console.error('[snapshot] jogos:', e.message); }
  try { tabelas = await mod.getStandings(); } catch (e) { console.error('[snapshot] tabelas:', e.message); }
}
const agora = Date.now();
const grava = (nome, obj) => { fs.writeFileSync(`public/data/${nome}`, JSON.stringify(obj)); console.log('[snapshot]', nome); };
grava('jogos.json', { atualizado: agora, jogos });
grava('classificacao.json', tabelas);
grava('resultados.json', { atualizado: agora, competicoes: mod ? mod.resultados(jogos, agora) : [] });
process.exit(0);
