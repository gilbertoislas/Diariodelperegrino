import { useState, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { storage } from "@/src/utils/storage";
import { lock, isUnlocked, hasAccount } from "@/src/utils/auth";
import { notify } from "@/src/utils/confirm";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

type Entry = {
  date: string;
  saved?: boolean;
  savedAt?: string;
  piedad: { ofrecimiento: boolean; meditacion: boolean; misa: boolean; santisimo: boolean; comunion: boolean; confesion: boolean; otro: boolean; reflexion: string };
  estudio: { evangelio: boolean; guia: boolean; otro: boolean; reflexion: string };
  accion: { contacto: boolean; testimonio: boolean; reunion: boolean; otro: boolean; reflexion: string };
};

const newEntry = (date: string): Entry => ({
  date,
  piedad: { ofrecimiento: false, meditacion: false, misa: false, santisimo: false, comunion: false, confesion: false, otro: false, reflexion: "" },
  estudio: { evangelio: false, guia: false, otro: false, reflexion: "" },
  accion: { contacto: false, testimonio: false, reunion: false, otro: false, reflexion: "" },
});

export default function TripieRegistro() {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const [entry, setEntry] = useState<Entry>(newEntry(today));
  const [section, setSection] = useState<"piedad" | "estudio" | "accion">("piedad");
  const [authOk, setAuthOk] = useState(false);

  const load = useCallback(async () => {
    const unlocked = await isUnlocked();
    if (!unlocked) {
      const exists = await hasAccount();
      router.replace(`/tripie-auth?mode=${exists ? "login" : "register"}` as any);
      return;
    }
    setAuthOk(true);
    const all = (await storage.getItem<Entry[]>("tripie_entries", [])) ?? [];
    const found = all.find((e) => e.date === today);
    setEntry(found || newEntry(today));
  }, [today, router]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const persist = async (next: Entry) => {
    setEntry(next);
    const all = (await storage.getItem<Entry[]>("tripie_entries", [])) ?? [];
    const idx = all.findIndex((e) => e.date === today);
    if (idx >= 0) all[idx] = next; else all.push(next);
    await storage.setItem("tripie_entries", all);
  };

  const toggle = (sec: keyof Entry, key: string) => {
    const next: any = { ...entry, [sec]: { ...(entry as any)[sec], [key]: !(entry as any)[sec][key] } };
    persist(next);
  };
  const setReflexion = (sec: keyof Entry, txt: string) => {
    const next: any = { ...entry, [sec]: { ...(entry as any)[sec], reflexion: txt } };
    persist(next);
  };

  const saveDay = async () => {
    const stamped: Entry = { ...entry, saved: true, savedAt: new Date().toISOString() };
    await persist(stamped);
    notify("✓ Día guardado", `Tu registro del Tripié del ${today} quedó guardado. Formulario limpio listo para el siguiente día.`);
    // Clear visible form (in-memory). The saved snapshot stays in storage.
    setEntry(newEntry(today));
    setSection("piedad");
  };

  const lockBtn = async () => { await lock(); router.replace("/(tabs)/tripie"); };

  if (!authOk) return <SafeAreaView style={styles.safe} />;

  const SECTIONS = {
    piedad: { title: "Piedad", emoji: "🏠", question: "¿Cómo sentí la presencia del Señor hoy?", items: [
      { key: "ofrecimiento", label: "Ofrecimiento" }, { key: "meditacion", label: "Meditación" }, { key: "misa", label: "Misa" }, { key: "comunion", label: "Comunión" }, { key: "confesion", label: "Confesión" }, { key: "santisimo", label: "Visita al Santísimo" }, { key: "otro", label: "Otro" },
    ] },
    estudio: { title: "Estudio", emoji: "🙏", question: "¿Qué idea nueva iluminó mi mente?", items: [
      { key: "evangelio", label: "Lectura del Evangelio" }, { key: "guia", label: "Guía del Peregrino" }, { key: "otro", label: "Otro" },
    ] },
    accion: { title: "Acción", emoji: "⛪", question: "¿Qué hice hoy para fermentar mi ambiente?", items: [
      { key: "contacto", label: "Contacto personal" }, { key: "testimonio", label: "Testimonio" }, { key: "reunion", label: "Reunión de Grupo" }, { key: "otro", label: "Otro" },
    ] },
  };
  const cur = SECTIONS[section];

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <View style={styles.topbar}>
          <TouchableOpacity onPress={() => router.back()} testID="back-btn" style={{ padding: 8 }}>
            <Ionicons name="chevron-back" size={26} color={COLORS.ink} />
          </TouchableOpacity>
          <Text style={styles.topTitle}>Registro · {today}</Text>
          <TouchableOpacity onPress={lockBtn} testID="lock-btn" style={{ padding: 8 }}>
            <Ionicons name="lock-closed" size={22} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.tabs}>
          {(Object.keys(SECTIONS) as Array<keyof typeof SECTIONS>).map((k) => (
            <TouchableOpacity key={k} testID={`tab-${k}`} onPress={() => setSection(k)} style={[styles.tab, section === k && styles.tabActive]}>
              <Text style={styles.tabEmoji}>{SECTIONS[k].emoji}</Text>
              <Text style={[styles.tabText, section === k && styles.tabTextActive]}>{SECTIONS[k].title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.sectionTitle}>{cur.emoji} {cur.title}</Text>
          <Text style={styles.sectionSubtitle}>Check list de hoy</Text>
          <View style={styles.checkCard}>
            {cur.items.map((it) => {
              const checked = (entry as any)[section][it.key];
              return (
                <TouchableOpacity key={it.key} testID={`check-${section}-${it.key}`} onPress={() => toggle(section, it.key)} style={styles.checkRow}>
                  <View style={[styles.checkbox, checked && styles.checkboxOn]}>
                    {checked && <Ionicons name="checkmark" size={16} color={COLORS.card} />}
                  </View>
                  <Text style={[styles.checkLabel, checked && styles.checkLabelOn]}>{it.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.sectionSubtitle}>Reflexión</Text>
          <Text style={styles.question}>{cur.question}</Text>
          <TextInput testID={`reflexion-${section}`} value={(entry as any)[section].reflexion} onChangeText={(t) => setReflexion(section, t)} placeholder="Escribe aquí..." placeholderTextColor={COLORS.muted} multiline style={styles.input} />

          <TouchableOpacity testID="save-day-btn" onPress={saveDay} style={styles.saveBtn}>
            <Ionicons name="save" size={18} color={COLORS.card} />
            <Text style={styles.saveText}>Guardar día y limpiar</Text>
          </TouchableOpacity>
          <Text style={styles.saveHint}>El registro queda guardado en la Hoja de Servicio. El formulario se limpia.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  topbar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 8 },
  topTitle: { color: COLORS.ink, fontSize: 15, fontWeight: "700" },
  tabs: { flexDirection: "row", paddingHorizontal: SPACING.md, gap: SPACING.sm, marginVertical: SPACING.sm },
  tab: { flex: 1, padding: 10, backgroundColor: COLORS.card, borderRadius: RADIUS.md, alignItems: "center", borderWidth: 1, borderColor: COLORS.border },
  tabActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tabEmoji: { fontSize: 22 },
  tabText: { color: COLORS.ink, fontWeight: "600", fontSize: 13, marginTop: 2 },
  tabTextActive: { color: COLORS.card },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  sectionTitle: { color: COLORS.ink, fontSize: 22, fontWeight: "700" },
  sectionSubtitle: { color: COLORS.muted, fontSize: 11, fontWeight: "700", letterSpacing: 1.2, marginTop: SPACING.md, marginBottom: SPACING.sm, textTransform: "uppercase" },
  checkCard: { backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding: SPACING.sm, borderWidth: 1, borderColor: COLORS.border },
  checkRow: { flexDirection: "row", alignItems: "center", padding: 12, gap: 12 },
  checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: COLORS.border, alignItems: "center", justifyContent: "center" },
  checkboxOn: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  checkLabel: { color: COLORS.ink, fontSize: 16 },
  checkLabelOn: { fontWeight: "600" },
  question: { color: COLORS.inkSoft, fontStyle: "italic", marginBottom: SPACING.sm, fontSize: 14 },
  input: { backgroundColor: COLORS.card, borderRadius: RADIUS.md, padding: SPACING.md, color: COLORS.ink, fontSize: 15, minHeight: 120, borderWidth: 1, borderColor: COLORS.border, textAlignVertical: "top" },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: COLORS.accent, padding: SPACING.md, borderRadius: RADIUS.md, marginTop: SPACING.xl },
  saveText: { color: COLORS.card, fontWeight: "700", fontSize: 16 },
  saveHint: { color: COLORS.muted, fontSize: 12, fontStyle: "italic", textAlign: "center", marginTop: 8 },
});
