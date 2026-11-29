// Lista ligas do Brasil, Itália e Mundo com IDs e temporadas para preencher o .env
const key = process.env.APISPORTS_KEY;
for (const country of ['Brazil', 'Italy', 'World', 'Europe']) {
  const j = await (await fetch(`https://v1.volleyball.api-sports.io/leagues?country=${country}`, { headers: { 'x-apisports-key': key } })).json();
  for (const l of j.response || []) console.log(country.padEnd(7), String(l.id).padEnd(6), l.name, '|', (l.seasons || []).map(s => s.season ?? s).slice(-3).join(','));
}
