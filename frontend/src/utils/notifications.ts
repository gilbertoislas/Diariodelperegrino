import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { storage } from "./storage";

const CHANNEL_ID = "diario-peregrino-recordatorios";
const PREF_KEY = "pref_notif";
const TIME_KEY = "pref_notif_time"; // "HH:MM"

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  } as any),
});

export async function ensureChannel() {
  if (Platform.OS === "android") {
    try {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: "Recordatorios espirituales",
        importance: Notifications.AndroidImportance.HIGH,
        sound: "default",
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#7B1F2E",
      });
    } catch (e) {
      console.log("channel err", e);
    }
  }
}

export async function requestPermissions(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  try {
    const current = await Notifications.getPermissionsAsync();
    if (current.status === "granted") return true;
    if (!current.canAskAgain) return false;
    const res = await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowBadge: false, allowSound: true },
    });
    return res.status === "granted";
  } catch (e) {
    console.log("perm err", e);
    return false;
  }
}

export async function getReminderTime(): Promise<{ hour: number; minute: number }> {
  const str = (await storage.getItem<string>(TIME_KEY, "08:00")) ?? "08:00";
  const [h, m] = str.split(":").map((x) => parseInt(x, 10));
  return { hour: isNaN(h) ? 8 : h, minute: isNaN(m) ? 0 : m };
}

export async function setReminderTime(hour: number, minute: number) {
  const str = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  await storage.setItem(TIME_KEY, str);
}

export async function cancelAllReminders() {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (e) {
    console.log("cancel err", e);
  }
}

export async function scheduleDailyReminder(hour: number, minute: number): Promise<boolean> {
  if (Platform.OS === "web") return false;
  try {
    await ensureChannel();
    await cancelAllReminders();
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Diario del Peregrino 🌈",
        body: "Es tiempo de tu Tripié: Piedad, Estudio y Acción. ¡De Colores!",
        sound: "default",
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId: CHANNEL_ID,
      } as any,
    });
    return true;
  } catch (e) {
    console.log("schedule err", e);
    return false;
  }
}

export async function enableReminders(): Promise<{ ok: boolean; reason?: string }> {
  if (Platform.OS === "web") {
    return { ok: false, reason: "Las notificaciones push no están disponibles en la versión web. Instala la app en tu celular." };
  }
  const granted = await requestPermissions();
  if (!granted) {
    return { ok: false, reason: "Permiso de notificaciones denegado. Actívalo desde la configuración del sistema." };
  }
  const { hour, minute } = await getReminderTime();
  const scheduled = await scheduleDailyReminder(hour, minute);
  await storage.setItem(PREF_KEY, scheduled);
  return { ok: scheduled, reason: scheduled ? undefined : "No se pudo programar el recordatorio." };
}

export async function disableReminders() {
  await cancelAllReminders();
  await storage.setItem(PREF_KEY, false);
}

export async function isEnabled(): Promise<boolean> {
  return ((await storage.getItem<boolean>(PREF_KEY, false)) ?? false) === true;
}
