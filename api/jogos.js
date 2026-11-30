import { getGames } from '../lib/sports.js';
export default async function handler(req, res) {
  try {
    const agora = Date.now(), jogos = (await getGames()).filter(j => j.ts > agora - 864e5 && j.ts < agora + 45 * 864e5);
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=86400');
    res.json({ atualizado: agora, jogos });
  } catch (e) { console.error(e); res.status(500).json({ erro: 'falha ao carregar jogos' }); }
}
