import { useState, useEffect, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { storage } from "@/src/utils/storage";
import { lock, isUnlocked } from "@/src/utils/auth";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

type Entry = {
  date: string;
  piedad: { ofrecimiento: boolean; meditacion: boolean; misa: boolean; santisimo: boolean; otro: boolean; reflexion: string };
  estudio: { evangelio: boolean; guia: boolean; otro: boolean; reflexion: string };
  accion: { contacto: boolean; testimonio: boolean; reunion: boolean; otro: boolean; reflexion: string };
};

const newEntry = (date: string): Entry => ({
  date,
  piedad: { ofrecimiento: false, meditacion: false, misa: false, santisimo: false, otro: false, reflexion: "" },
  estudio: { evangelio: false, guia: false, otro: false, reflexion: "" },
  accion: { contacto: false, testimonio: false, reunion: false, otro: false, reflexion: "" },
});

export default function TripieDashboard() {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const [entry, setEntry] = useState<Entry>(newEntry(today));
  const [section, setSection] = useState<"piedad" | "estudio" | "accion">("piedad");

  const load = useCallback(async () => {
    const all = (await storage.getItem<Entry[]>("tripie_entries", [])) ?? [];
    const found = all.find((e) => e.date === today);
    setEntry(found || newEntry(today));
  }, [today]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const save = async (next: Entry) => {
    setEntry(next);
    const all = (await storage.getItem<Entry[]>("tripie_entries", [])) ?? [];
    const idx = all.findIndex((e) => e.date === today);
    if (idx >= 0) all[idx] = next; else all.push(next);
    await storage.setItem("tripie_entries", all);
  };

  const toggle = (sec: keyof Entry, key: string) => {
    const next: any = { ...entry, [sec]: { ...(entry as any)[sec], [key]: !(entry as any)[sec][key] } };
    save(next);
  };
  const setReflexion = (sec: keyof Entry, txt: string) => {
    const next: any = { ...entry, [sec]: { ...(entry as any)[sec], reflexion: txt } };
    save(next);
  };

  const logout = () => {
    Alert.alert("Cerrar sesión", "¿Quieres bloquear tu sesión del Tripié?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Bloquear", onPress: async () => { await lock(); router.replace("/(tabs)/tripie"); } },
    ]);
  };

  const SECTIONS = {
    piedad: {
      title: "Piedad",
      icon: "home" as const,
      emoji: "🏠",
      question: "¿Cómo sentí la presencia del Señor hoy?",
      items: [
        { key: "ofrecimiento", label: "Ofrecimiento" },
        { key: "meditacion", label: "Meditación" },
        { key: "misa", label: "Misa" },
        { key: "santisimo", label: "Visita al Santísimo" },
        { key: "otro", label: "Otro" },
      ],
    },
    estudio: {
      title: "Estudio",
      icon: "book" as const,
      emoji: "🙏",
      question: "¿Qué idea nueva iluminó mi mente?",
      items: [
        { key: "evangelio", label: "Lectura del Evangelio" },
        { key: "guia", label: "Guía del Peregrino" },
        { key: "otro", label: "Otro" },
      ],
    },
    accion: {
      title: "Acción",
      icon: "people" as const,
      emoji: "⛪",
      question: "¿Qué hice hoy para fermentar mi ambiente?",
      items: [
        { key: "contacto", label: "Contacto personal" },
        { key: "testimonio", label: "Testimonio" },
        { key: "reunion", label: "Reunión de Grupo" },
        { key: "otro", label: "Otro" },
      ],
    },
  };
  const cur = SECTIONS[section];

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <View style={styles.topbar}>
          <TouchableOpacity onPress={() => router.back()} testID="back-btn" style={{ padding: 8 }}>
            <Ionicons name="chevron-back" size={26} color={COLORS.ink} />
          </TouchableOpacity>
          <Text style={styles.topTitle}>Tripié · {today}</Text>
          <View style={{ flexDirection: "row" }}>
            <TouchableOpacity testID="hoja-servicio-btn" onPress={() => router.push("/hoja-servicio")} style={{ padding: 8 }}>
              <Ionicons name="bar-chart" size={22} color={COLORS.primary} />
            </TouchableOpacity>
            <TouchableOpacity onPress={logout} style={{ padding: 8 }} testID="logout-btn">
              <Ionicons name="log-out" size={22} color={COLORS.ink} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.tabs}>
          {(Object.keys(SECTIONS) as Array<keyof typeof SECTIONS>).map((k) => (
            <TouchableOpacity
              key={k}
              testID={`tab-${k}`}
              onPress={() => setSection(k)}
              style={[styles.tab, section === k && styles.tabActive]}
            >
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
                <TouchableOpacity
                  key={it.key}
                  testID={`check-${section}-${it.key}`}
                  onPress={() => toggle(section, it.key)}
                  style={styles.checkRow}
                >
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
          <TextInput
            testID={`reflexion-${section}`}
            value={(entry as any)[section].reflexion}
            onChangeText={(t) => setReflexion(section, t)}
            placeholder="Escribe aquí..."
            placeholderTextColor={COLORS.muted}
            multiline
            style={styles.input}
          />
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
  scroll: { padding: SPACING.lg },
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
});
