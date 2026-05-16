// Shared local-session helpers for Tripié + Examen (both use same credentials)
import { storage } from "@/src/utils/storage";

export function hashPwd(str: string): string {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = (h * 33) ^ str.charCodeAt(i);
  return (h >>> 0).toString(16);
}

export async function hasAccount(): Promise<boolean> {
  const u = (await storage.secureGet<string>("tripie_user", "")) ?? "";
  return !!u;
}

export async function isUnlocked(): Promise<boolean> {
  return ((await storage.getItem<boolean>("session_unlocked", false)) ?? false) === true;
}

export async function unlock() {
  await storage.setItem("session_unlocked", true);
}

export async function lock() {
  await storage.setItem("session_unlocked", false);
}

export async function login(user: string, pass: string): Promise<boolean> {
  const su = (await storage.secureGet<string>("tripie_user", "")) ?? "";
  const sp = (await storage.secureGet<string>("tripie_pass", "")) ?? "";
  if (su === user.trim() && sp === hashPwd(pass)) {
    await unlock();
    return true;
  }
  return false;
}

export async function register(user: string, pass: string, cursillo: string): Promise<void> {
  await storage.secureSet("tripie_user", user.trim());
  await storage.secureSet("tripie_pass", hashPwd(pass));
  await storage.secureSet("tripie_cursillo", cursillo.trim());
  await unlock();
}

export async function getCursillo(): Promise<string> {
  return (await storage.secureGet<string>("tripie_cursillo", "")) ?? "";
}

export async function getUserName(): Promise<string> {
  return (await storage.secureGet<string>("tripie_user", "")) ?? "";
}
