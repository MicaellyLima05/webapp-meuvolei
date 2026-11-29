import webpush from 'web-push';
import { getGames } from '../../lib/sports.js';
import * as store from '../../lib/store.js';
const hora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });

// Chamado a cada ~5 min. Avisa jogos que começam em até 5min30 (uma vez por jogo).
export default async function handler(req, res) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo) return res.status(500).json({ erro: 'CRON_SECRET não configurado' });
  if (req.headers.authorization !== `Bearer ${segredo}`) return res.status(401).end();
  if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) return res.status(500).json({ erro: 'chaves VAPID não configuradas' });
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:voce@exemplo.com', process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);

  const agora = Date.now();
  const jogos = (await getGames()).filter(j => { const d = (j.ts - agora) / 1000; return d <= 330 && d > -60; });
  if (!jogos.length) return res.json({ jogos: 0, enviados: 0 });

  const subs = Object.entries(await store.hgetall('subs'));
  let enviados = 0;
  for (const j of jogos) {
    if (!(await store.claim(`sent:${j.id}`, 172800))) continue;
    const min = Math.max(0, Math.round((j.ts - agora) / 60000));
    const payload = JSON.stringify({ title: `${j.a} x ${j.b}`, tag: j.id, url: '/',
      body: `${min ? `Começa em ${min} min` : 'Começa agora'} · ${hora.format(j.ts)} (Brasília) · ${j.tv}` });
    await Promise.all(subs.filter(([, v]) => v.ids?.includes(j.id) || v.grupos?.includes(j.grupo)).map(async ([k, v]) => {
      try { await webpush.sendNotification(v.s, payload); enviados++; }
      catch (e) { if ([404, 410].includes(e.statusCode)) await store.hdel('subs', k); else console.error(e.statusCode, e.body); }
    }));
  }
  res.json({ jogos: jogos.length, enviados });
}
