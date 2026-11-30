import { getStandings } from '../lib/sports.js';
export default async function handler(req, res) {
  try { res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=86400'); res.json(await getStandings()); }
  catch (e) { console.error(e); res.status(500).json({ erro: 'falha ao carregar classificações' }); }
}
