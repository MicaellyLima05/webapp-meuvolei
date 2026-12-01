import { getGamesFast, resultados } from '../lib/sports.js';
export default async function handler(req, res) {
  try {
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=86400');
    res.json({ atualizado: Date.now(), competicoes: resultados(await getGamesFast()) });
  } catch (e) { console.error(e); res.status(500).json({ erro: 'falha ao carregar resultados' }); }
}
