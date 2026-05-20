import { useState, useEffect, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Pressable, LayoutAnimation, Platform, UIManager, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { CONFESION, ACTO_CONTRICION, PASOS_CONFESION, type ConfesionSeccion } from "@/src/data/confesion";
import { hasAccount, isUnlocked, lock } from "@/src/utils/auth";
import { addDraft } from "@/src/utils/confesionHistory";
import { notify } from "@/src/utils/confirm";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const SECTION_COLORS: Record<ConfesionSeccion["id"], { bg: string; chip: string }> = {
  dios: { bg: "#3D5A47", chip: "#D9B871" },
  projimo: { bg: "#7B1F2E", chip: "#D9B871" },
  unomismo: { bg: "#1F4D5A", chip: "#D9B871" },
};

export default function Confesion() {
  const router = useRouter();
  const [authState, setAuthState] = useState<"loading" | "ok">("loading");
  const [active, setActive] = useState<ConfesionSeccion["id"]>("dios");
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [showHelp, setShowHelp] = useState(false);

  const checkAuth = useCallback(async () => {
    const unlocked = await isUnlocked();
    if (unlocked) {
      setAuthState("ok");
      return;
    }
    const exists = await hasAccount();
    router.replace(`/tripie-auth?mode=${exists ? "login" : "register"}&redirect=confesion` as any);
  }, [router]);

  useFocusEffect(useCallback(() => { checkAuth(); }, [checkAuth]));

  const lockSession = async () => {
    await lock();
    router.replace("/(tabs)/devociones");
  };

  const section = CONFESION.find((s) => s.id === active)!;
  const totalChecked = Object.values(checked).filter(Boolean).length;

  if (authState !== "ok") {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const toggle = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setChecked((c) => ({ ...c, [id]: !c[id] }));
  };

  const reset = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setChecked({});
  };

  const saveDraft = async () => {
    const draft = await addDraft(checked);
    if (!draft) {
      notify("Sin selección", "Marca al menos un punto antes de guardar el resumen.");
      return;
    }
    notify("✓ Resumen guardado", `Se archivó tu examen con ${draft.items.length} punto(s). Puedes revisarlo cuando te prepares para confesarte.`);
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setChecked({});
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.topbar}>
        <TouchableOpacity onPress={() => router.back()} testID="back-btn" style={{ padding: 8 }}>
          <Ionicons name="chevron-back" size={26} color={COLORS.ink} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Confesión 🔒</Text>
        <View style={{ flexDirection: "row" }}>
          <TouchableOpacity onPress={() => router.push("/confesion-historial")} testID="archive-btn" style={{ padding: 8 }}>
            <Ionicons name="archive" size={22} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowHelp((s) => !s)} testID="help-btn" style={{ padding: 8 }}>
            <Ionicons name={showHelp ? "close-circle" : "help-circle"} size={24} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={lockSession} testID="lock-btn" style={{ padding: 8 }}>
            <Ionicons name="lock-closed" size={22} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.label}>SACRAMENTO DE LA RECONCILIACIÓN</Text>
        <Text style={styles.title}>Examen para confesarme</Text>
        <Text style={styles.subtitle}>Pide la luz del Espíritu Santo y revisa tu vida con sinceridad.</Text>

        {showHelp && (
          <View style={styles.helpCard}>
            <Text style={styles.helpTitle}>Los 5 pasos de una buena confesión</Text>
            {PASOS_CONFESION.map((p) => (
              <View key={p.num} style={styles.stepRow}>
                <View style={styles.stepNum}><Text style={styles.stepNumText}>{p.num}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.stepTitle}>{p.title}</Text>
                  <Text style={styles.stepDesc}>{p.desc}</Text>
                </View>
              </View>
            ))}
            <View style={styles.contricionBox}>
              <Text style={styles.contricionLabel}>ACTO DE CONTRICIÓN</Text>
              <Text style={styles.contricionText}>{ACTO_CONTRICION}</Text>
            </View>
          </View>
        )}

        <View style={styles.tabsRow}>
          {CONFESION.map((s) => {
            const on = s.id === active;
            return (
              <Pressable
                key={s.id}
                testID={`tab-${s.id}`}
                onPress={() => { LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut); setActive(s.id); }}
                style={[styles.tab, on && { backgroundColor: SECTION_COLORS[s.id].bg, borderColor: SECTION_COLORS[s.id].bg }]}
              >
                <Text style={styles.tabEmoji}>{s.emoji}</Text>
                <Text style={[styles.tabText, on && styles.tabTextOn]} numberOfLines={1}>
                  {s.id === "dios" ? "Dios" : s.id === "projimo" ? "Prójimo" : "Uno mismo"}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={[styles.introCard, { backgroundColor: SECTION_COLORS[section.id].bg }]}>
          <Text style={styles.introEmoji}>{section.emoji}</Text>
          <Text style={styles.introTitle}>{section.title}</Text>
          <Text style={styles.introText}>{section.intro}</Text>
        </View>

        <View style={styles.itemsList}>
          {section.items.map((it) => {
            const on = !!checked[it.id];
            return (
              <Pressable
                key={it.id}
                testID={`item-${it.id}`}
                onPress={() => toggle(it.id)}
                style={[styles.item, on && styles.itemOn]}
                android_ripple={{ color: "rgba(123,31,46,0.08)" }}
              >
                <View style={[styles.check, on && { backgroundColor: SECTION_COLORS[section.id].bg, borderColor: SECTION_COLORS[section.id].bg }]}>
                  {on && <Ionicons name="checkmark" size={16} color={COLORS.card} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.itemText, on && styles.itemTextOn]}>{it.text}</Text>
                  {it.hint ? <Text style={styles.itemHint}>{it.hint}</Text> : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        {totalChecked > 0 && (
          <View style={styles.summary}>
            <Ionicons name="alert-circle" size={22} color={COLORS.gold} />
            <Text style={styles.summaryText}>
              Has marcado {totalChecked} {totalChecked === 1 ? "punto" : "puntos"}. Recuerda llevarlos al confesor con humildad y dolor sincero.
            </Text>
          </View>
        )}

        <TouchableOpacity onPress={saveDraft} style={styles.saveBtn} testID="save-draft-btn">
          <Ionicons name="archive" size={18} color={COLORS.card} />
          <Text style={styles.saveText}>Guardar resumen para confesarme</Text>
        </TouchableOpacity>


        <TouchableOpacity onPress={reset} style={styles.resetBtn} testID="reset-btn">
          <Ionicons name="refresh" size={16} color={COLORS.primary} />
          <Text style={styles.resetText}>Reiniciar examen</Text>
        </TouchableOpacity>

        <View style={styles.quoteBox}>
          <Text style={styles.quote}>
            “Confiésense unos a otros sus pecados, y oren los unos por los otros para ser sanados.” — Sant 5,16
          </Text>
        </View>

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  topbar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 8 },
  topTitle: { color: COLORS.ink, fontSize: 17, fontWeight: "700" },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  label: { color: COLORS.gold, fontSize: 11, fontWeight: "700", letterSpacing: 1.4 },
  title: { color: COLORS.ink, fontSize: 26, fontWeight: "700", marginTop: 6 },
  subtitle: { color: COLORS.inkSoft, fontSize: 14, fontStyle: "italic", marginTop: 6, marginBottom: SPACING.lg },
  helpCard: { backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.md, borderWidth: 1, borderColor: COLORS.gold },
  helpTitle: { color: COLORS.ink, fontWeight: "800", fontSize: 15, marginBottom: SPACING.sm },
  stepRow: { flexDirection: "row", gap: SPACING.sm, marginTop: SPACING.sm, alignItems: "flex-start" },
  stepNum: { width: 26, height: 26, borderRadius: 13, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center" },
  stepNumText: { color: COLORS.card, fontWeight: "800", fontSize: 13 },
  stepTitle: { color: COLORS.ink, fontWeight: "700", fontSize: 14 },
  stepDesc: { color: COLORS.inkSoft, fontSize: 13, marginTop: 2, lineHeight: 18 },
  contricionBox: { backgroundColor: "#FDF5EA", borderRadius: RADIUS.md, padding: SPACING.md, marginTop: SPACING.md },
  contricionLabel: { color: COLORS.gold, fontWeight: "800", fontSize: 11, letterSpacing: 1 },
  contricionText: { color: COLORS.inkSoft, fontStyle: "italic", marginTop: 6, lineHeight: 21, fontSize: 13 },
  tabsRow: { flexDirection: "row", gap: 6, marginBottom: SPACING.md },
  tab: { flex: 1, paddingVertical: 10, paddingHorizontal: 8, borderRadius: RADIUS.md, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 6 },
  tabEmoji: { fontSize: 16 },
  tabText: { color: COLORS.ink, fontWeight: "700", fontSize: 13 },
  tabTextOn: { color: COLORS.card },
  introCard: { borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.md },
  introEmoji: { fontSize: 28 },
  introTitle: { color: COLORS.card, fontWeight: "800", fontSize: 18, marginTop: 4 },
  introText: { color: "rgba(255,255,255,0.85)", fontSize: 13, marginTop: 6, lineHeight: 19 },
  itemsList: { gap: SPACING.sm },
  item: { flexDirection: "row", gap: SPACING.sm, padding: SPACING.md, backgroundColor: COLORS.card, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, alignItems: "flex-start" },
  itemOn: { backgroundColor: "#FDF5EA", borderColor: COLORS.gold },
  check: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: COLORS.border, alignItems: "center", justifyContent: "center", marginTop: 2 },
  itemText: { color: COLORS.ink, fontSize: 14, lineHeight: 20 },
  itemTextOn: { color: COLORS.inkSoft },
  itemHint: { color: COLORS.muted, fontSize: 11, fontStyle: "italic", marginTop: 4 },
  summary: { flexDirection: "row", gap: SPACING.sm, alignItems: "center", marginTop: SPACING.lg, padding: SPACING.md, backgroundColor: "#3D5A47", borderRadius: RADIUS.md },
  summaryText: { flex: 1, color: COLORS.card, fontSize: 13, lineHeight: 19 },
  resetBtn: { flexDirection: "row", alignSelf: "center", alignItems: "center", gap: 6, marginTop: SPACING.md, padding: 8 },
  resetText: { color: COLORS.primary, fontWeight: "700" },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: COLORS.primary, paddingVertical: 12, paddingHorizontal: 18, borderRadius: RADIUS.md, marginTop: SPACING.lg },
  saveText: { color: COLORS.card, fontWeight: "700", fontSize: 14 },
  quoteBox: { backgroundColor: "#FDF5EA", padding: SPACING.md, borderRadius: RADIUS.md, marginTop: SPACING.lg },
  quote: { color: COLORS.inkSoft, fontStyle: "italic", lineHeight: 22, fontSize: 14, textAlign: "center" },
});
