import { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { storage } from "@/src/utils/storage";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

export default function TripieTab() {
  const router = useRouter();
  const [hasAccount, setHasAccount] = useState<boolean | null>(null);

  const check = useCallback(async () => {
    const u = await storage.secureGet<string>("tripie_user", "");
    setHasAccount(!!u);
  }, []);

  useFocusEffect(
    useCallback(() => {
      check();
    }, [check])
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.container}>
        <View style={styles.iconCircle}>
          <Ionicons name="shield-checkmark" size={56} color={COLORS.primary} />
        </View>
        <Text style={styles.title}>Tripié del Cuarto Día</Text>
        <Text style={styles.subtitle}>
          Piedad • Estudio • Acción{"\n"}Tu diario espiritual privado, solo en tu dispositivo.
        </Text>

        <TouchableOpacity
          testID="tripie-enter-btn"
          style={styles.primaryBtn}
          onPress={() => router.push(hasAccount ? "/tripie-auth?mode=login" : "/tripie-auth?mode=register")}
        >
          <Ionicons name="lock-closed" size={18} color={COLORS.card} />
          <Text style={styles.primaryBtnText}>
            {hasAccount === null ? "..." : hasAccount ? "Entrar al Tripié" : "Crear cuenta"}
          </Text>
        </TouchableOpacity>

        <View style={styles.infoBox}>
          <Ionicons name="lock-closed" size={14} color={COLORS.accent} />
          <Text style={styles.infoText}>
            Tu información está cifrada y solo se almacena en tu dispositivo. Nada se envía a servidores.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: SPACING.lg },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#F7EBE9",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.lg,
  },
  title: { color: COLORS.ink, fontSize: 26, fontWeight: "700", textAlign: "center" },
  subtitle: { color: COLORS.inkSoft, fontSize: 15, textAlign: "center", marginTop: SPACING.sm, lineHeight: 22 },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    marginTop: SPACING.xl,
  },
  primaryBtnText: { color: COLORS.card, fontSize: 16, fontWeight: "700" },
  infoBox: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#EDF3EF",
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginTop: SPACING.xl,
    maxWidth: 340,
  },
  infoText: { flex: 1, color: COLORS.accent, fontSize: 12, lineHeight: 18 },
});
