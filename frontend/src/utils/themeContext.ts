import { useEffect, useState } from "react";
import { storage } from "@/src/utils/storage";

const LIGHT = {
  bg: "#FBF7F0",
  card: "#FFFFFF",
  primary: "#7B1E3A",
  primaryDark: "#5C1428",
  gold: "#C9A961",
  goldDark: "#9C8344",
  ink: "#2A1F1B",
  inkSoft: "#5B4D45",
  border: "#E8DFD0",
  muted: "#8B7E72",
  accent: "#3D5A47",
  cardAlt: "#FDF5EA",
};

const DARK = {
  bg: "#161210",
  card: "#221C18",
  primary: "#C8597A",
  primaryDark: "#7B1E3A",
  gold: "#D9B871",
  goldDark: "#9C8344",
  ink: "#F0E8DC",
  inkSoft: "#C7BCB0",
  border: "#3A2E27",
  muted: "#8B7E72",
  accent: "#7BA98B",
  cardAlt: "#2A211B",
};

export type Palette = typeof LIGHT;

let _listeners: Array<(p: Palette) => void> = [];
let _current: Palette = LIGHT;

export function getPalette(): Palette {
  return _current;
}

export async function loadInitialTheme() {
  const dark = (await storage.getItem<boolean>("pref_dark", false)) ?? false;
  _current = dark ? DARK : LIGHT;
}

export async function setDarkMode(on: boolean) {
  await storage.setItem("pref_dark", on);
  _current = on ? DARK : LIGHT;
  _listeners.forEach((fn) => fn(_current));
}

export function useTheme(): Palette {
  const [pal, setPal] = useState<Palette>(_current);
  useEffect(() => {
    const fn = (p: Palette) => setPal(p);
    _listeners.push(fn);
    // also re-check on mount in case loaded asynchronously
    (async () => {
      const dark = (await storage.getItem<boolean>("pref_dark", false)) ?? false;
      const next = dark ? DARK : LIGHT;
      if (next !== _current) {
        _current = next;
        setPal(next);
      }
    })();
    return () => {
      _listeners = _listeners.filter((x) => x !== fn);
    };
  }, []);
  return pal;
}
