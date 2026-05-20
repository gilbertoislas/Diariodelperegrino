// Cache utility con expiración para evangelio, meditación, etc.
// Estrategia: stale-while-revalidate — devuelve caché inmediatamente,
// y al mismo tiempo dispara un fetch en background para actualizar la siguiente vez.

import { storage } from "./storage";

const BACKEND = process.env.EXPO_PUBLIC_BACKEND_URL;

interface CacheEntry<T> {
  data: T;
  ts: number; // epoch ms
}

const KEYS = {
  gospel: "cache_gospel_today",
  meditacion: "cache_meditacion_today",
  prayer: "cache_prayer_of_day",
};

const TTL_MS = 6 * 60 * 60 * 1000; // 6h: revalida varias veces al día

async function getCache<T>(key: string): Promise<T | null> {
  const c = await storage.getItem<CacheEntry<T> | null>(key, null);
  if (!c || typeof c !== "object" || !("data" in c)) return null;
  return c.data;
}

async function getCacheFresh<T>(key: string): Promise<T | null> {
  const c = await storage.getItem<CacheEntry<T> | null>(key, null);
  if (!c || typeof c !== "object" || !("data" in c)) return null;
  if (Date.now() - c.ts > TTL_MS) return null;
  return c.data;
}

async function setCache<T>(key: string, data: T): Promise<void> {
  await storage.setItem(key, { data, ts: Date.now() });
}

/**
 * Devuelve la copia en caché inmediatamente (si existe) y dispara un fetch en background
 * para refrescar el caché. La UI siempre ve algo rápido.
 *
 * onData se llama 1 o 2 veces:
 *  - primera con caché si existe
 *  - segunda con datos frescos del backend si hay conexión
 */
export async function staleWhileRevalidate<T>(
  key: string,
  endpoint: string,
  onData: (data: T) => void,
): Promise<void> {
  const cached = await getCache<T>(key);
  if (cached) onData(cached);

  const fresh = await getCacheFresh<T>(key);
  if (fresh) return; // no es necesario refrescar

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    const res = await fetch(`${BACKEND}${endpoint}`, { signal: ctrl.signal });
    clearTimeout(timer);
    if (!res.ok) throw new Error("non 200");
    const data = (await res.json()) as T;
    await setCache(key, data);
    onData(data);
  } catch (e) {
    console.log("revalidate error", endpoint, e);
  }
}

/** Pre-carga gospel, meditación y oración-del-día (no bloquea UI). */
export async function prefetchDailyContent(): Promise<void> {
  const tasks = [
    fetchAndCache(KEYS.gospel, "/api/gospel/today"),
    fetchAndCache(KEYS.meditacion, "/api/meditacion-diaria"),
    fetchAndCache(KEYS.prayer, "/api/prayer-of-the-day"),
  ];
  await Promise.allSettled(tasks);
}

async function fetchAndCache(key: string, endpoint: string): Promise<void> {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    const res = await fetch(`${BACKEND}${endpoint}`, { signal: ctrl.signal });
    clearTimeout(timer);
    if (!res.ok) return;
    const data = await res.json();
    await setCache(key, data);
  } catch (e) {
    console.log("prefetch err", endpoint, e);
  }
}

export const CACHE_KEYS = KEYS;
