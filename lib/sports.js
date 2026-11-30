import fs from 'node:fs';
import path from 'node:path';
import { LEAGUES, grupoDe } from './config.js';
import * as store from './store.js';
import { waitUntil } from '@vercel/functions';

const KEY = process.env.APISPORTS_KEY;
const BASE = 'https://v1.volleyball.api-sports.io';
const TTL = +process.env.CACHE_SECONDS || 3600;
const dado = f => JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', f), 'utf8'));
const slug = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-');
const hoje = () => new Date().toISOString().slice(0, 10);
const ativa = l => !!(l?.id && KEY) && (!l.janela || (hoje() >= l.janela[0] && hoje() <= l.janela[1]));

async function buscar(rota, qs, ck) {
  const r = await fetch(`${BASE}/${rota}?${qs}`, { headers: { 'x-apisports-key': KEY }, signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error(`API-Sports ${rota} HTTP ${r.status}`);
  const j = await r.json();
  const erros = Array.isArray(j.errors) ? j.errors : Object.values(j.errors || {});
  if (erros.length) throw new Error(`API-Sports ${rota}: ${erros.join('; ')}`);
  await store.set(ck, { t: Date.now(), v: j.response }, 7 * 86400);
  return j.response;
}
// Cache com "stale-while-revalidate": se há cópia (mesmo velha), responde na hora e atualiza em segundo plano.
async function api(rota, params) {
  const qs = new URLSearchParams(params), ck = `api:${rota}:${qs}`;
  const c = await store.get(ck);
  if (c?.v) {
    if (Date.now() - c.t >= TTL * 1000) waitUntil(buscar(rota, qs, ck).catch(e => console.error('refresh', rota, e.message)));
    return c.v;
  }
  return buscar(rota, qs, ck); // só na primeiríssima vez
}

// Jogo normalizado: { id, ts(ms UTC), a, b, fa/fb (emoji) | la/lb (logo), comp, tv, grupo, status, placar }
export async function getGames() {
  const vivos = [], ok = new Set();
  await Promise.all(LEAGUES.filter(ativa).map(async l => {
    try {
      for (const g of await api('games', { league: l.id, season: l.season })) {
        const a = g.teams.home.name, b = g.teams.away.name, grupo = l.grupo || grupoDe(a, b);
        if (!grupo) continue;
        vivos.push({ id: `${l.key}-${g.id}`, ts: g.timestamp * 1000, a, b, la: g.teams.home.logo, lb: g.teams.away.logo,
          comp: l.nome + (g.week ? ` · ${g.week}` : ''), tv: l.tv, grupo, status: g.status?.short,
          placar: g.scores ? { a: g.scores.home, b: g.scores.away } : null });
      }
      ok.add(l.key);
    } catch (e) { console.error(l.key, e.message); } // cai no JSON manual
  }));
  const manual = dado('jogos.json').jogos.filter(j => !ok.has(j.liga)).map(j => ({
    id: `${j.liga}-${j.data}-${slug(j.a)}-${slug(j.b)}`, ts: Date.parse(`${j.data}T${j.hora}:00-03:00`),
    a: j.a, b: j.b, fa: j.fa, fb: j.fb, comp: j.comp, tv: j.tv, grupo: j.grupo }));
  const ov = dado('tv-overrides.json');
  return [...vivos, ...manual].map(j => {
    const d = new Date(j.ts).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
    const o = ov.find(x => x.data === d && (j.a + j.b).toLowerCase().includes(x.time.toLowerCase()));
    return o ? { ...j, tv: o.tv } : j;
  }).sort((x, y) => x.ts - y.ts);
}

export async function getStandings() {
  const base = dado('classificacao.json'); delete base._ajuda;
  await Promise.all(['superliga', 'lva1', 'vnl', 'copa'].map(async key => {
    const l = LEAGUES.find(x => x.key === key);
    if (!ativa(l)) return;
    try {
      const rows = (await api('standings', { league: l.id, season: l.season })).flat().sort((x, y) => x.position - y.position)
        .map(x => [x.position, x.team.name, x.points, x.games?.played, x.games?.win?.total, x.games?.lose?.total].map(v => String(v ?? '-')));
      if (rows.length) base[key] = { ...base[key], cols: ['#', 'Time', 'Pts', 'J', 'V', 'D'], linhas: rows, atualizado: 'Atualizado automaticamente (API-Sports).' };
    } catch (e) { console.error(key, e.message); }
  }));
  return base;
}
