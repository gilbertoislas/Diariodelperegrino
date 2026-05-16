import { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { hasAccount, isUnlocked, lock } from "@/src/utils/auth";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

export default function TripieTab() {
  const router = useRouter();
  const [state, setState] = useState<"loading" | "no-account" | "locked" | "unlocked">("loading");

  const check = useCallback(async () => {
    const unlocked = await isUnlocked();
    if (unlocked) {
      setState("unlocked");
      return;
    }
    const exists = await hasAccount();
    setState(exists ? "locked" : "no-account");
  }, []);

  useFocusEffect(useCallback(() => { check(); }, [check]));

  const enter = () => {
    if (state === "unlocked") router.push("/tripie-dashboard");
    else if (state === "locked") router.push("/tripie-auth?mode=login");
    else if (state === "no-account") router.push("/tripie-auth?mode=register");
  };

  const lockNow = async () => {
    await lock();
    check();
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.container}>
        <View style={styles.iconCircle}>
          <Ionicons name={state === "unlocked" ? "shield-checkmark" : "shield"} size={56} color={COLORS.primary} />
        </View>
        <Text style={styles.title}>Tripié del Cuarto Día</Text>
        <Text style={styles.subtitle}>Piedad • Estudio • Acción{"\n"}Tu diario espiritual privado, solo en tu dispositivo.</Text>

        {state === "loading" ? (
          <ActivityIndicator color={COLORS.primary} style={{ marginTop: 24 }} />
        ) : (
          <>
            <TouchableOpacity testID="tripie-enter-btn" style={styles.primaryBtn} onPress={enter}>
              <Ionicons name={state === "unlocked" ? "open" : state === "no-account" ? "person-add" : "lock-open"} size={18} color={COLORS.card} />
              <Text style={styles.primaryBtnText}>
                {state === "unlocked" ? "Entrar al Tripié" : state === "no-account" ? "Crear cuenta" : "Desbloquear con contraseña"}
              </Text>
            </TouchableOpacity>
            {state === "unlocked" && (
              <TouchableOpacity onPress={lockNow} style={styles.lockBtn} testID="lock-btn">
                <Ionicons name="lock-closed" size={14} color={COLORS.muted} />
                <Text style={styles.lockText}>Bloquear sesión</Text>
              </TouchableOpacity>
            )}
          </>
        )}

        <View style={styles.infoBox}>
          <Ionicons name="lock-closed" size={14} color={COLORS.accent} />
          <Text style={styles.infoText}>Tu información está cifrada y solo se almacena en tu dispositivo. Nada se envía a servidores. El Examen de Conciencia comparte la misma contraseña.</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: SPACING.lg },
  iconCircle: { width: 120, height: 120, borderRadius: 60, backgroundColor: "#F7EBE9", alignItems: "center", justifyContent: "center", marginBottom: SPACING.lg },
  title: { color: COLORS.ink, fontSize: 26, fontWeight: "700", textAlign: "center" },
  subtitle: { color: COLORS.inkSoft, fontSize: 15, textAlign: "center", marginTop: SPACING.sm, lineHeight: 22 },
  primaryBtn: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: COLORS.primary, paddingHorizontal: SPACING.lg, paddingVertical: 14, borderRadius: RADIUS.md, marginTop: SPACING.xl },
  primaryBtnText: { color: COLORS.card, fontSize: 16, fontWeight: "700" },
  lockBtn: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: SPACING.md, padding: 8 },
  lockText: { color: COLORS.muted, fontSize: 13 },
  infoBox: { flexDirection: "row", gap: 8, backgroundColor: "#EDF3EF", padding: SPACING.md, borderRadius: RADIUS.md, marginTop: SPACING.xl, maxWidth: 360 },
  infoText: { flex: 1, color: COLORS.accent, fontSize: 12, lineHeight: 18 },
});
