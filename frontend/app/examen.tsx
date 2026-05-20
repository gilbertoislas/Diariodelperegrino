import { useState, useEffect, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { EXAMEN_CONCIENCIA_PASOS } from "@/src/data/prayers";
import { storage } from "@/src/utils/storage";
import { hasAccount, isUnlocked, lock } from "@/src/utils/auth";
import { addExamen } from "@/src/utils/examenHistory";
import { notify } from "@/src/utils/confirm";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

export default function Examen() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [note, setNote] = useState("");
  const [authState, setAuthState] = useState<"loading" | "ok" | "need-auth">("loading");

  const checkAuth = useCallback(async () => {
    const unlocked = await isUnlocked();
    if (unlocked) {
      setAuthState("ok");
      return true;
    }
    const exists = await hasAccount();
    router.replace(`/tripie-auth?mode=${exists ? "login" : "register"}&redirect=examen` as any);
    setAuthState("need-auth");
    return false;
  }, [router]);

  useFocusEffect(useCallback(() => { checkAuth(); }, [checkAuth]));

  useEffect(() => {
    if (authState !== "ok") return;
    (async () => {
      const today = new Date().toISOString().slice(0, 10);
      const n = (await storage.secureGet<string>(`examen_${today}`, "")) ?? "";
      setNote(n);
    })();
  }, [authState]);

  const saveNote = async (txt: string) => {
    setNote(txt);
    const today = new Date().toISOString().slice(0, 10);
    await storage.secureSet(`examen_${today}`, txt);
  };

  const lockSession = async () => {
    await lock();
    router.replace("/(tabs)");
  };

  const saveDay = async () => {
    const today = new Date().toISOString().slice(0, 10);
    if (!note.trim()) {
      notify("Sin texto", "Escribe tu reflexión del día antes de guardar.");
      return;
    }
    await addExamen(note);
    await storage.secureSet(`examen_${today}_saved`, new Date().toISOString());
    notify("✓ Examen guardado", `Tu Examen de Conciencia del ${today} quedó guardado en el historial. Se mantendrá 30 días.`);
    setNote("");
    await storage.secureSet(`examen_${today}`, "");
    setStep(0);
  };

  if (authState !== "ok") {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loadingBox}>
          <ActivityIndicator color={COLORS.primary} />
          <Text style={{ color: COLORS.muted, marginTop: 12 }}>Verificando...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.topbar}>
        <TouchableOpacity onPress={() => router.back()} testID="back-btn" style={{ padding: 8 }}>
          <Ionicons name="chevron-back" size={26} color={COLORS.ink} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Examen 🔒</Text>
        <View style={{ flexDirection: "row" }}>
          <TouchableOpacity onPress={() => router.push("/examen-historial")} testID="historial-btn" style={{ padding: 8 }}>
            <Ionicons name="time" size={22} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={lockSession} testID="lock-examen-btn" style={{ padding: 8 }}>
            <Ionicons name="lock-closed" size={22} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.label}>PASO {step + 1} DE {EXAMEN_CONCIENCIA_PASOS.length}</Text>
        <View style={styles.card}>
          <Text style={styles.text}>{EXAMEN_CONCIENCIA_PASOS[step]}</Text>
        </View>

        <View style={styles.dots}>
          {EXAMEN_CONCIENCIA_PASOS.map((_, i) => (
            <View key={i} style={[styles.dot, i === step && styles.dotActive]} />
          ))}
        </View>

        <View style={styles.navRow}>
          <TouchableOpacity onPress={() => setStep(Math.max(0, step - 1))} disabled={step === 0} testID="prev-step">
            <Ionicons name="chevron-back-circle" size={44} color={step === 0 ? COLORS.border : COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setStep(Math.min(EXAMEN_CONCIENCIA_PASOS.length - 1, step + 1))} disabled={step === EXAMEN_CONCIENCIA_PASOS.length - 1} testID="next-step">
            <Ionicons name="chevron-forward-circle" size={44} color={step === EXAMEN_CONCIENCIA_PASOS.length - 1 ? COLORS.border : COLORS.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.diaryHeader}>
          <Ionicons name="lock-closed" size={14} color={COLORS.accent} />
          <Text style={styles.diaryHeaderText}>Diario espiritual privado (cifrado en tu dispositivo)</Text>
        </View>
        <TextInput testID="diary-input" value={note} onChangeText={saveNote} placeholder="Escribe tu reflexión de hoy..." placeholderTextColor={COLORS.muted} multiline style={styles.input} />

        <TouchableOpacity testID="save-examen-btn" onPress={saveDay} style={styles.saveBtn}>
          <Ionicons name="save" size={18} color={COLORS.card} />
          <Text style={styles.saveText}>Guardar día y limpiar</Text>
        </TouchableOpacity>
        <Text style={styles.saveHint}>Tu reflexión queda guardada. El formulario se limpia.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  loadingBox: { flex: 1, alignItems: "center", justifyContent: "center" },
  topbar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 8 },
  topTitle: { color: COLORS.ink, fontSize: 16, fontWeight: "700" },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  label: { color: COLORS.gold, fontSize: 11, fontWeight: "700", letterSpacing: 1.5 },
  card: { backgroundColor: COLORS.card, padding: SPACING.lg, borderRadius: RADIUS.lg, marginTop: SPACING.md, borderLeftWidth: 4, borderLeftColor: COLORS.primary },
  text: { color: COLORS.ink, fontSize: 17, lineHeight: 26 },
  dots: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: SPACING.md },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.border },
  dotActive: { backgroundColor: COLORS.primary, width: 24 },
  navRow: { flexDirection: "row", justifyContent: "space-around", marginTop: SPACING.md },
  diaryHeader: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: SPACING.xl, marginBottom: SPACING.sm },
  diaryHeaderText: { color: COLORS.accent, fontSize: 12, fontWeight: "600" },
  input: { backgroundColor: COLORS.card, borderRadius: RADIUS.md, padding: SPACING.md, color: COLORS.ink, fontSize: 15, minHeight: 140, borderWidth: 1, borderColor: COLORS.border, textAlignVertical: "top" },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: COLORS.accent, padding: SPACING.md, borderRadius: RADIUS.md, marginTop: SPACING.xl },
  saveText: { color: COLORS.card, fontWeight: "700", fontSize: 16 },
  saveHint: { color: COLORS.muted, fontSize: 12, fontStyle: "italic", textAlign: "center", marginTop: 8 },
});
