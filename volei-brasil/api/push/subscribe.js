import crypto from 'node:crypto';
import * as store from '../../lib/store.js';
const hash = e => crypto.createHash('sha1').update(e).digest('hex');
export default async function handler(req, res) {
  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  if (req.method === 'DELETE') { if (b.endpoint) await store.hdel('subs', hash(b.endpoint)); return res.json({ ok: true }); }
  if (req.method !== 'POST') return res.status(405).end();
  const s = b.subscription;
  if (!s?.endpoint?.startsWith('https://') || !s.keys) return res.status(400).json({ erro: 'subscription inválida' });
  const ids = (b.ids || []).slice(0, 300).map(String);
  const grupos = (b.grupos || []).filter(g => ['Brasil', 'Itália'].includes(g));
  await store.hset('subs', hash(s.endpoint), { s, ids, grupos, em: Date.now() });
  res.json({ ok: true });
}
