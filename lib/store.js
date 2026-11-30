import { Redis } from '@upstash/redis';
const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const r = url && token ? new Redis({ url, token }) : null;
const mem = new Map();
const T = (p, ms = 2500) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('redis timeout')), ms))]);
const seguro = async (f, vazio) => { try { return await f(); } catch (e) { console.error('[redis]', e.message); return vazio; } }; // fallback só para dev local (não persiste na Vercel)
export const temRedis = !!r;
export const get = k => r ? seguro(() => T(r.get(k)), null) : Promise.resolve(mem.get(k) ?? null);
export const set = (k, v, ttl) => r ? seguro(() => T(r.set(k, v, ttl ? { ex: ttl } : undefined)), null) : Promise.resolve(void mem.set(k, v));
export const hset = async (h, f, v) => r ? r.hset(h, { [f]: v }) : void mem.set(h, { ...(mem.get(h) || {}), [f]: v });
export const hgetall = async h => (r ? await r.hgetall(h) : mem.get(h)) || {};
export const hdel = async (h, f) => { if (r) return r.hdel(h, f); const o = { ...(mem.get(h) || {}) }; delete o[f]; mem.set(h, o); };
export const claim = async (k, ttl) => r ? (await r.set(k, 1, { nx: true, ex: ttl })) === 'OK' : !mem.has(k) && !!mem.set(k, 1);
