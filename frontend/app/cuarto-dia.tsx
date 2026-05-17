import { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { hasAccount, isUnlocked, lock, getCursillo } from "@/src/utils/auth";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

export default function CuartoDia() {
  const router = useRouter();
  const [authState, setAuthState] = useState<"loading" | "ok" | "redirecting">("loading");
  const [cursillo, setCursillo] = useState("");

  const checkAuth = useCallback(async () => {
    const unlocked = await isUnlocked();
    if (unlocked) {
      setAuthState("ok");
      setCursillo(await getCursillo());
      return;
    }
    const exists = await hasAccount();
    setAuthState("redirecting");
    router.replace(`/tripie-auth?mode=${exists ? "login" : "register"}&redirect=cuarto-dia` as any);
  }, [router]);

  useFocusEffect(useCallback(() => { checkAuth(); }, [checkAuth]));

  const lockSession = async () => {
    await lock();
    router.replace("/(tabs)");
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
        <Text style={styles.topTitle}>4to Día 🔒</Text>
        <TouchableOpacity onPress={lockSession} testID="lock-btn" style={{ padding: 8 }}>
          <Ionicons name="lock-closed" size={22} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.label}>VIVIR EL 4TO DÍA</Text>
        <Text style={styles.title}>Sección Privada</Text>
        {cursillo ? <Text style={styles.cursillo}>Cursillo #{cursillo} — ¡El mejor! 🌈</Text> : null}
        <Text style={styles.subtitle}>"Cristo cuenta contigo... ¡Cuenta con Cristo!"</Text>

        <Text style={styles.h2}>Meditación</Text>
        <TouchableOpacity testID="cd-prep" style={[styles.card, { backgroundColor: "#3D5A47" }]} onPress={() => router.push("/prayer/meditacion_preparatoria")}>
          <View style={styles.cardLeft}>
            <Ionicons name="leaf" size={28} color={COLORS.card} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Oración Preparatoria</Text>
            <Text style={styles.cardSub}>Antes de meditar</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.card} />
        </TouchableOpacity>

        <TouchableOpacity testID="cd-gracias" style={[styles.card, { backgroundColor: COLORS.goldDark }]} onPress={() => router.push("/prayer/meditacion_gracias")}>
          <View style={styles.cardLeft}>
            <Ionicons name="sparkles" size={28} color={COLORS.card} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Acción de Gracias</Text>
            <Text style={styles.cardSub}>Al terminar la meditación</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.card} />
        </TouchableOpacity>

        <Text style={styles.h2}>Examen de Conciencia</Text>
        <TouchableOpacity testID="cd-examen" style={[styles.card, { backgroundColor: COLORS.primary }]} onPress={() => router.push("/examen")}>
          <View style={styles.cardLeft}>
            <Ionicons name="moon" size={28} color={COLORS.card} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Examen diario</Text>
            <Text style={styles.cardSub}>Diario espiritual privado</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.card} />
        </TouchableOpacity>

        <Text style={styles.h2}>Tripié del Cuarto Día</Text>
        <TouchableOpacity testID="cd-tripie" style={[styles.card, { backgroundColor: COLORS.primaryDark }]} onPress={() => router.push("/tripie-dashboard")}>
          <View style={styles.cardLeft}>
            <Ionicons name="shield-checkmark" size={28} color={COLORS.card} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Piedad · Estudio · Acción</Text>
            <Text style={styles.cardSub}>Check list + reflexiones</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.card} />
        </TouchableOpacity>

        <TouchableOpacity testID="cd-hoja" style={styles.cardOutline} onPress={() => router.push("/hoja-servicio")}>
          <Ionicons name="bar-chart" size={22} color={COLORS.primary} />
          <Text style={styles.cardOutlineText}>Hoja de Servicio (Resumen semanal)</Text>
          <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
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
  cursillo: { color: COLORS.gold, fontWeight: "700", marginTop: 4, fontSize: 13 },
  subtitle: { color: COLORS.inkSoft, fontStyle: "italic", marginTop: 4, marginBottom: SPACING.md, fontSize: 14 },
  h2: { color: COLORS.muted, fontSize: 12, fontWeight: "700", letterSpacing: 1.2, marginTop: SPACING.lg, marginBottom: SPACING.sm, textTransform: "uppercase" },
  card: { flexDirection: "row", alignItems: "center", borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.sm, gap: SPACING.md },
  cardLeft: { width: 48, height: 48, borderRadius: 24, backgroundColor: "rgba(255,255,255,0.18)", alignItems: "center", justifyContent: "center" },
  cardTitle: { color: COLORS.card, fontSize: 16, fontWeight: "700" },
  cardSub: { color: "rgba(255,255,255,0.82)", fontSize: 12, marginTop: 2 },
  cardOutline: { flexDirection: "row", alignItems: "center", gap: 12, padding: SPACING.md, backgroundColor: COLORS.card, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, marginTop: SPACING.sm },
  cardOutlineText: { flex: 1, color: COLORS.ink, fontWeight: "600", fontSize: 14 },
});
