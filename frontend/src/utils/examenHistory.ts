// Historial de exámenes de conciencia.
// Cada examen se guarda como una entrada con date + text.
// Se mantiene durante 30 días y luego se purga automáticamente.

import { storage } from "./storage";

const KEY = "examen_history_v1";
const TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 días

export interface ExamenEntry {
  date: string; // YYYY-MM-DD
  text: string;
  savedAt: number; // epoch ms
}

export async function getAllExamenes(): Promise<ExamenEntry[]> {
  const list = (await storage.secureGet<ExamenEntry[]>(KEY, [])) ?? [];
  // Purgar entradas > 30 días automáticamente
  const now = Date.now();
  const fresh = list.filter((e) => now - e.savedAt < TTL_MS);
  if (fresh.length !== list.length) {
    await storage.secureSet(KEY, fresh);
  }
  // Más reciente primero
  return [...fresh].sort((a, b) => b.savedAt - a.savedAt);
}

export async function addExamen(text: string): Promise<void> {
  if (!text || !text.trim()) return;
  const list = (await storage.secureGet<ExamenEntry[]>(KEY, [])) ?? [];
  const today = new Date().toISOString().slice(0, 10);
  // Si ya hay uno del mismo día, lo reemplazamos
  const filtered = list.filter((e) => e.date !== today);
  filtered.push({ date: today, text: text.trim(), savedAt: Date.now() });
  await storage.secureSet(KEY, filtered);
}

export async function deleteExamen(date: string): Promise<void> {
  const list = (await storage.secureGet<ExamenEntry[]>(KEY, [])) ?? [];
  const next = list.filter((e) => e.date !== date);
  await storage.secureSet(KEY, next);
}

export async function clearAllExamenes(): Promise<void> {
  await storage.secureSet(KEY, []);
}

export function formatExamenForShare(items: ExamenEntry[]): string {
  if (items.length === 0) return "No tengo exámenes registrados aún.";
  const lines: string[] = ["📿 *Mis Exámenes de Conciencia*", "_Diario del Peregrino_", ""];
  for (const e of items) {
    const d = new Date(e.date + "T00:00:00").toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" });
    lines.push(`📅 *${d.charAt(0).toUpperCase() + d.slice(1)}*`);
    lines.push(e.text);
    lines.push("");
  }
  lines.push("— De Colores 🌈");
  return lines.join("\n");
}
