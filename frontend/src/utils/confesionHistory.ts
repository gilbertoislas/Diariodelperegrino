// Historial de borradores de Confesión.
// Cada vez que el usuario "guarda" sus items seleccionados antes de confesarse,
// se archiva un snapshot con fecha + items + textos.

import { storage } from "./storage";
import { CONFESION } from "@/src/data/confesion";

const KEY = "confesion_history_v1";

export interface ConfesionDraft {
  id: string;
  date: string; // YYYY-MM-DD
  savedAt: number;
  // Mapa de id de item marcado → texto del item
  items: Array<{ id: string; section: string; text: string; hint?: string }>;
}

export async function getAllDrafts(): Promise<ConfesionDraft[]> {
  const list = (await storage.secureGet<ConfesionDraft[]>(KEY, [])) ?? [];
  return [...list].sort((a, b) => b.savedAt - a.savedAt);
}

export async function addDraft(checked: Record<string, boolean>): Promise<ConfesionDraft | null> {
  const items: ConfesionDraft["items"] = [];
  for (const sec of CONFESION) {
    for (const it of sec.items) {
      if (checked[it.id]) {
        items.push({ id: it.id, section: sec.title, text: it.text, hint: it.hint });
      }
    }
  }
  if (items.length === 0) return null;

  const list = (await storage.secureGet<ConfesionDraft[]>(KEY, [])) ?? [];
  const draft: ConfesionDraft = {
    id: `c_${Date.now()}`,
    date: new Date().toISOString().slice(0, 10),
    savedAt: Date.now(),
    items,
  };
  list.push(draft);
  await storage.secureSet(KEY, list);
  return draft;
}

export async function deleteDraft(id: string): Promise<void> {
  const list = (await storage.secureGet<ConfesionDraft[]>(KEY, [])) ?? [];
  const next = list.filter((d) => d.id !== id);
  await storage.secureSet(KEY, next);
}

export async function clearAllDrafts(): Promise<void> {
  await storage.secureSet(KEY, []);
}
