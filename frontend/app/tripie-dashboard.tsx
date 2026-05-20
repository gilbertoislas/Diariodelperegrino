import { useState, useCallback } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { hasAccount, isUnlocked, lock, getCursillo, getUserName } from "@/src/utils/auth";
import { storage } from "@/src/utils/storage";
import TripleRing, { TripleRingLegend } from "@/src/components/TripleRing";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

export default function TripieHub() {
  const router = useRouter();
  const [state, setState] = useState<"loading" | "ok">("loading");
  const [user, setUser] = useState("");
  const [cursillo, setCursillo] = useState("");
  const [todayProgress, setTodayProgress] = useState({ piedad: 0, estudio: 0, accion: 0 });

  const score = (entry: any, sec: string): number => {
    // Cada sección vale 1/3 del día. Se considera "cumplida" si HAY al menos:
    //  - un checkbox marcado, o
    //  - texto en la reflexión.
    if (!entry) return 0;
    const block = entry[sec] || {};
    const anyChecked = Object.entries(block).some(([k, v]) => k !== "reflexion" && v === true);
    const hasNote = typeof block.reflexion === "string" && block.reflexion.trim().length > 0;
    return anyChecked || hasNote ? 1 : 0;
  };

  const loadProgress = useCallback(async () => {
    const all = (await storage.getItem<any[]>("tripie_entries", [])) ?? [];
    const today = new Date().toISOString().slice(0, 10);
    const e = all.find((x) => x.date === today);
    setTodayProgress({
      piedad: score(e, "piedad"),
      estudio: score(e, "estudio"),
      accion: score(e, "accion"),
    });
  }, []);

  const check = useCallback(async () => {
    const unlocked = await isUnlocked();
    if (unlocked) {
      setUser(await getUserName());
      setCursillo(await getCursillo());
      await loadProgress();
      setState("ok");
      return;
    }
    const exists = await hasAccount();
    router.replace(`/tripie-auth?mode=${exists ? "login" : "register"}` as any);
  }, [router, loadProgress]);

  useFocusEffect(useCallback(() => { check(); }, [check]));

  const lockSession = async () => { await lock(); router.replace("/(tabs)/tripie"); };

  if (state !== "ok") {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loadingBox}>
          <ActivityIndicator color={COLORS.primary} />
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
        <Text style={styles.topTitle}>Tripié 🔒</Text>
        <TouchableOpacity onPress={lockSession} testID="lock-btn" style={{ padding: 8 }}>
          <Ionicons name="lock-closed" size={22} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.label}>VIVIR EL 4TO DÍA</Text>
        <Text style={styles.title}>Tu Tripié</Text>
        {user ? <Text style={styles.userText}>Hola, {user}</Text> : null}
        {cursillo ? <Text style={styles.cursillo}>Cursillo #{cursillo} — ¡El mejor! 🌈</Text> : null}
        <Text style={styles.subtitle}>El Tripié del cuarto día se compone de 3 partes</Text>

        <View style={styles.ringCard}>
          <Text style={styles.ringTitle}>Avance de hoy</Text>
          <TripleRing
            size={200}
            thickness={16}
            gap={4}
            piedad={todayProgress.piedad}
            estudio={todayProgress.estudio}
            accion={todayProgress.accion}
            labelTop={`${Math.round(((todayProgress.piedad + todayProgress.estudio + todayProgress.accion) / 3) * 100)}%`}
            labelBottom="HOY"
          />
          <TripleRingLegend />
          <Text style={styles.ringHint}>
            {Math.round(todayProgress.piedad * 100)}% Piedad · {Math.round(todayProgress.estudio * 100)}% Estudio · {Math.round(todayProgress.accion * 100)}% Acción
          </Text>
        </View>

        <TouchableOpacity testID="hub-registro" style={[styles.card, { backgroundColor: COLORS.primary }]} onPress={() => router.push("/tripie-registro")}>
          <View style={styles.cardLeft}><Ionicons name="checkmark-done-circle" size={28} color={COLORS.card} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardLabel}>1 · REGISTRO</Text>
            <Text style={styles.cardTitle}>Registro del Tripié</Text>
            <Text style={styles.cardSub}>Piedad · Estudio · Acción</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.card} />
        </TouchableOpacity>

        <TouchableOpacity testID="hub-examen" style={[styles.card, { backgroundColor: "#3D5A47" }]} onPress={() => router.push("/examen")}>
          <View style={styles.cardLeft}><Ionicons name="moon" size={28} color={COLORS.card} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardLabel}>2 · CONCIENCIA</Text>
            <Text style={styles.cardTitle}>Examen de Conciencia</Text>
            <Text style={styles.cardSub}>Reflexión + diario espiritual</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.card} />
        </TouchableOpacity>

        <TouchableOpacity testID="hub-hoja" style={[styles.card, { backgroundColor: COLORS.goldDark }]} onPress={() => router.push("/hoja-servicio")}>
          <View style={styles.cardLeft}><Ionicons name="bar-chart" size={28} color={COLORS.card} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardLabel}>3 · SERVICIO</Text>
            <Text style={styles.cardTitle}>Hoja de Servicio</Text>
            <Text style={styles.cardSub}>Resumen semanal · Exportar</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.card} />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  loadingBox: { flex: 1, alignItems: "center", justifyContent: "center" },
  topbar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 8 },
  topTitle: { color: COLORS.ink, fontSize: 17, fontWeight: "700" },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  label: { color: COLORS.gold, fontSize: 11, fontWeight: "700", letterSpacing: 1.5 },
  title: { color: COLORS.ink, fontSize: 28, fontWeight: "700", marginTop: 4 },
  userText: { color: COLORS.ink, marginTop: 4, fontWeight: "600" },
  cursillo: { color: COLORS.gold, fontWeight: "700", marginTop: 2, fontSize: 13 },
  subtitle: { color: COLORS.inkSoft, fontStyle: "italic", marginTop: 8, marginBottom: SPACING.lg, fontSize: 14 },
  card: { flexDirection: "row", alignItems: "center", borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.sm, gap: SPACING.md },
  cardLeft: { width: 48, height: 48, borderRadius: 24, backgroundColor: "rgba(255,255,255,0.18)", alignItems: "center", justifyContent: "center" },
  cardLabel: { color: "rgba(255,255,255,0.7)", fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  cardTitle: { color: COLORS.card, fontSize: 16, fontWeight: "700", marginTop: 1 },
  cardSub: { color: "rgba(255,255,255,0.82)", fontSize: 12, marginTop: 2 },
  ringCard: { backgroundColor: COLORS.card, borderRadius: RADIUS.xl, padding: SPACING.lg, alignItems: "center", marginBottom: SPACING.md, borderWidth: 1, borderColor: COLORS.border },
  ringTitle: { color: COLORS.muted, fontSize: 11, fontWeight: "800", letterSpacing: 1.3, marginBottom: SPACING.md },
  ringHint: { color: COLORS.inkSoft, fontSize: 12, marginTop: 10, textAlign: "center" },
});
