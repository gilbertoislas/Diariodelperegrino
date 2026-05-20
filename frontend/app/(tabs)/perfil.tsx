import { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity, Alert, Platform, Modal } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import DateTimePicker from "@react-native-community/datetimepicker";
import { storage } from "@/src/utils/storage";
import { hasAccount, getUserName, getCursillo, lock } from "@/src/utils/auth";
import { setDarkMode } from "@/src/utils/themeContext";
import { confirm, notify } from "@/src/utils/confirm";
import { enableReminders, disableReminders, isEnabled as notifEnabled, getReminderTime, setReminderTime, scheduleDailyReminder } from "@/src/utils/notifications";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

export default function Perfil() {
  const router = useRouter();
  const [darkMode, setDarkModeState] = useState(false);
  const [notif, setNotif] = useState(false);
  const [notifTime, setNotifTime] = useState<{ hour: number; minute: number }>({ hour: 8, minute: 0 });
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [voice, setVoice] = useState<"female" | "male">("female");
  const [fontSize, setFontSize] = useState<"sm" | "md" | "lg">("md");
  const [accountExists, setAccountExists] = useState(false);
  const [userName, setUserName] = useState("");
  const [cursillo, setCursillo] = useState("");

  const refresh = useCallback(async () => {
    setDarkModeState((await storage.getItem<boolean>("pref_dark", false)) ?? false);
    setNotif(await notifEnabled());
    setNotifTime(await getReminderTime());
    setVoice(((await storage.getItem<string>("pref_voice", "female")) ?? "female") as any);
    setFontSize(((await storage.getItem<string>("pref_fontsize", "md")) ?? "md") as any);
    const exists = await hasAccount();
    setAccountExists(exists);
    if (exists) {
      setUserName(await getUserName());
      setCursillo(await getCursillo());
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const save = async (k: string, v: any) => { await storage.setItem(k, v); };

  const toggleDark = async (v: boolean) => {
    setDarkModeState(v);
    await setDarkMode(v);
    notify(
      v ? "Modo oscuro guardado 🌙" : "Modo claro guardado ☀",
      "Cierra y vuelve a abrir la aplicación para que todos los colores se actualicen completamente."
    );
  };

  const toggleNotif = async (v: boolean) => {
    if (v) {
      const res = await enableReminders();
      setNotif(res.ok);
      if (res.ok) {
        const t = await getReminderTime();
        notify("Recordatorios activados 🔔", `Te avisaremos cada día a las ${pad(t.hour)}:${pad(t.minute)} para tu Tripié.`);
      } else {
        notify("No se pudieron activar", res.reason || "Intenta de nuevo.");
      }
    } else {
      await disableReminders();
      setNotif(false);
      notify("Recordatorios desactivados", "Ya no recibirás avisos diarios.");
    }
  };

  const onTimePicked = async (event: any, date?: Date) => {
    setShowTimePicker(Platform.OS === "ios");
    if (event.type === "dismissed" || !date) return;
    const h = date.getHours();
    const m = date.getMinutes();
    setNotifTime({ hour: h, minute: m });
    await setReminderTime(h, m);
    if (notif) {
      const ok = await scheduleDailyReminder(h, m);
      if (ok) notify("Hora actualizada", `Tu recordatorio diario ahora será a las ${pad(h)}:${pad(m)}.`);
    }
  };

  const createOrEditUser = () => {
    if (accountExists) {
      notify(
        "Cuenta actual",
        `Usuario: ${userName}\nCursillo: #${cursillo}\n\nPara cambiar credenciales, primero borra tu cuenta completa y crea una nueva.`
      );
    } else {
      router.push("/tripie-auth?mode=register");
    }
  };

  const deleteTripieData = () => {
    confirm(
      "Borrar registros del Tripié",
      "Esto eliminará TODOS los registros diarios del Tripié (checklists y reflexiones). Tu cuenta y el Examen NO se borran. ¿Continuar?",
      async () => {
        await storage.removeItem("tripie_entries");
        notify("✓ Listo", "Se borraron todos los registros del Tripié. Tu cuenta sigue activa.");
      },
      { confirmText: "Borrar Tripié", destructive: true }
    );
  };

  const deleteExamenData = () => {
    confirm(
      "Borrar registros del Examen",
      "Esto eliminará TODAS las reflexiones diarias del Examen de Conciencia. Tu cuenta y el Tripié NO se borran. ¿Continuar?",
      async () => {
        const today = new Date();
        for (let i = -7; i <= 90; i++) {
          const d = new Date(today);
          d.setDate(today.getDate() - i);
          await storage.secureRemove(`examen_${d.toISOString().slice(0, 10)}`);
        }
        notify("✓ Listo", "Se borraron las reflexiones del Examen de Conciencia.");
      },
      { confirmText: "Borrar Examen", destructive: true }
    );
  };

  const deleteAccount = () => {
    confirm(
      "Borrar cuenta completa",
      "Esto eliminará: usuario, contraseña, cursillo, TODOS los registros del Tripié y TODAS las reflexiones del Examen. Esta acción NO se puede deshacer. ¿Continuar?",
      async () => {
        await storage.secureRemove("tripie_user");
        await storage.secureRemove("tripie_pass");
        await storage.secureRemove("tripie_cursillo");
        await storage.removeItem("tripie_entries");
        await lock();
        const today = new Date();
        for (let i = -7; i <= 90; i++) {
          const d = new Date(today);
          d.setDate(today.getDate() - i);
          await storage.secureRemove(`examen_${d.toISOString().slice(0, 10)}`);
        }
        await refresh();
        notify("✓ Listo", "Tu cuenta y todos los datos asociados fueron borrados.");
      },
      { confirmText: "Borrar todo", destructive: true }
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Perfil</Text>
        <Text style={styles.subtitle}>Configura tu experiencia espiritual</Text>

        <Section title="Cuenta">
          <TouchableOpacity style={styles.row} onPress={createOrEditUser} testID="account-row">
            <Ionicons name={accountExists ? "person-circle" : "person-add"} size={22} color={COLORS.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>{accountExists ? userName : "Crear usuario (Tripié + Examen)"}</Text>
              {accountExists && <Text style={styles.rowSub}>Cursillo #{cursillo}</Text>}
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
          </TouchableOpacity>
        </Section>

        <Section title="Preferencias">
          <Row icon="moon" label="Modo oscuro" right={<Switch testID="switch-dark" value={darkMode} onValueChange={toggleDark} trackColor={{ true: COLORS.primary, false: COLORS.border }} />} />
          <Row icon="notifications" label="Recordatorios" right={<Switch testID="switch-notif" value={notif} onValueChange={(v) => { setNotif(v); save("pref_notif", v); }} trackColor={{ true: COLORS.primary, false: COLORS.border }} />} />
        </Section>

        <Section title="Audio">
          <View style={styles.row}>
            <Ionicons name="musical-notes" size={20} color={COLORS.primary} />
            <Text style={styles.rowLabel}>Himno "De Colores"</Text>
            <View style={{ flex: 1 }} />
            <TouchableOpacity onPress={() => router.push("/de-colores")} testID="open-decolores" style={styles.openLink}>
              <Text style={styles.openLinkText}>Abrir</Text>
              <Ionicons name="chevron-forward" size={16} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
        </Section>

        <Section title="Lectura">
          <View style={styles.row}>
            <Ionicons name="text" size={20} color={COLORS.primary} />
            <Text style={styles.rowLabel}>Tamaño de fuente</Text>
          </View>
          <View style={styles.segment}>
            <SegBtn label="A" active={fontSize === "sm"} onPress={() => { setFontSize("sm"); save("pref_fontsize", "sm"); }} testID="font-sm" />
            <SegBtn label="A+" active={fontSize === "md"} onPress={() => { setFontSize("md"); save("pref_fontsize", "md"); }} testID="font-md" />
            <SegBtn label="A++" active={fontSize === "lg"} onPress={() => { setFontSize("lg"); save("pref_fontsize", "lg"); }} testID="font-lg" />
          </View>
        </Section>

        {accountExists && (
          <Section title="Privacidad">
            <TouchableOpacity style={styles.dangerRow} onPress={deleteTripieData} testID="delete-tripie-btn">
              <Ionicons name="trash" size={18} color="#B45309" />
              <View style={{ flex: 1 }}>
                <Text style={styles.dangerTitle}>Borrar registros del Tripié</Text>
                <Text style={styles.dangerSub}>Mantiene tu cuenta y el Examen</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.dangerRow} onPress={deleteExamenData} testID="delete-examen-btn">
              <Ionicons name="trash" size={18} color="#B45309" />
              <View style={{ flex: 1 }}>
                <Text style={styles.dangerTitle}>Borrar registros del Examen</Text>
                <Text style={styles.dangerSub}>Mantiene tu cuenta y el Tripié</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.dangerRow} onPress={deleteAccount} testID="delete-account-btn">
              <Ionicons name="warning" size={18} color="#B91C1C" />
              <View style={{ flex: 1 }}>
                <Text style={[styles.dangerTitle, { color: "#B91C1C" }]}>Borrar cuenta completa</Text>
                <Text style={styles.dangerSub}>Cuenta + Tripié + Examen</Text>
              </View>
            </TouchableOpacity>
          </Section>
        )}

        <Text style={styles.footer}>Diario del Peregrino · v1.0{"\n"}Hecho con fe ✝</Text>
      </ScrollView>

      {showTimePicker && (
        Platform.OS === "ios" ? (
          <Modal transparent animationType="slide" onRequestClose={() => setShowTimePicker(false)}>
            <View style={styles.modalBg}>
              <View style={styles.timeModal}>
                <View style={styles.timeModalHead}>
                  <Text style={styles.timeModalTitle}>Hora del recordatorio</Text>
                  <TouchableOpacity onPress={() => setShowTimePicker(false)} testID="close-time-picker">
                    <Text style={styles.timeModalDone}>Listo</Text>
                  </TouchableOpacity>
                </View>
                <DateTimePicker
                  value={(() => { const d = new Date(); d.setHours(notifTime.hour); d.setMinutes(notifTime.minute); return d; })()}
                  mode="time"
                  display="spinner"
                  onChange={onTimePicked}
                  textColor={COLORS.ink}
                />
              </View>
            </View>
          </Modal>
        ) : (
          <DateTimePicker
            value={(() => { const d = new Date(); d.setHours(notifTime.hour); d.setMinutes(notifTime.minute); return d; })()}
            mode="time"
            is24Hour
            display="clock"
            onChange={onTimePicked}
          />
        )
      )}
    </SafeAreaView>
  );
}

function pad(n: number): string { return String(n).padStart(2, "0"); }

function Section({ title, children }: any) {
  return (
    <View style={{ marginTop: SPACING.lg }}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

function Row({ icon, label, right }: any) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={20} color={COLORS.primary} />
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={{ flex: 1 }} />
      {right}
    </View>
  );
}

function SegBtn({ label, active, onPress, testID }: any) {
  return (
    <TouchableOpacity testID={testID} onPress={onPress} style={[styles.segBtn, active && styles.segBtnActive]}>
      <Text style={[styles.segBtnText, active && styles.segBtnTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  title: { color: COLORS.ink, fontSize: 28, fontWeight: "700" },
  subtitle: { color: COLORS.inkSoft, fontSize: 14, marginTop: 4, fontStyle: "italic" },
  sectionTitle: { color: COLORS.muted, fontSize: 12, fontWeight: "700", letterSpacing: 1.2, marginBottom: SPACING.sm, textTransform: "uppercase" },
  sectionCard: { backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
  rowLabel: { color: COLORS.ink, fontSize: 15, fontWeight: "500" },
  rowSub: { color: COLORS.muted, fontSize: 12, marginTop: 2 },
  segment: { flexDirection: "row", gap: 6, marginTop: 8 },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.sm, backgroundColor: COLORS.bg, alignItems: "center" },
  segBtnActive: { backgroundColor: COLORS.primary },
  segBtnText: { color: COLORS.inkSoft, fontWeight: "600" },
  segBtnTextActive: { color: COLORS.card },
  dangerRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  dangerTitle: { color: "#B45309", fontSize: 15, fontWeight: "600" },
  dangerSub: { color: COLORS.muted, fontSize: 12, marginTop: 2 },
  footer: { textAlign: "center", color: COLORS.muted, fontSize: 12, marginTop: SPACING.xl, lineHeight: 18 },
  timeRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10, paddingLeft: 28, borderTopWidth: 1, borderTopColor: COLORS.border },
  timeText: { color: COLORS.primary, fontWeight: "700", fontSize: 15 },
  openLink: { flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 6, paddingHorizontal: 8 },
  openLinkText: { color: COLORS.primary, fontWeight: "700" },
  modalBg: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  timeModal: { backgroundColor: COLORS.bg, padding: SPACING.lg, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  timeModalHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: SPACING.md },
  timeModalTitle: { color: COLORS.ink, fontSize: 17, fontWeight: "700" },
  timeModalDone: { color: COLORS.primary, fontWeight: "700", fontSize: 16 },
});
