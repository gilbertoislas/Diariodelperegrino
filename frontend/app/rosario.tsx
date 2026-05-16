import { useState, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { getMisterioOfDay } from "@/src/data/prayers";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

export default function Rosario() {
  const router = useRouter();
  const misterio = getMisterioOfDay();
  const [currentMisterio, setCurrentMisterio] = useState(0); // 0-4
  const [aves, setAves] = useState(0);

  const tapAve = () => {
    if (aves < 10) setAves(aves + 1);
  };

  const advance = () => {
    if (currentMisterio < 4) {
      setCurrentMisterio(currentMisterio + 1);
      setAves(0);
    } else {
      Alert.alert(
        "🌹 Rosario completado",
        `Has terminado los 5 misterios ${misterio.name.toLowerCase()}. ¡Que María Santísima te bendiga!`,
        [{ text: "Amén", onPress: () => router.back() }]
      );
    }
  };

  const reset = () => setAves(0);

  const prevMisterio = () => {
    if (currentMisterio > 0) {
      setCurrentMisterio((m) => m - 1);
      setAves(0);
    }
  };

  const m = misterio.misterios[currentMisterio];
  const isComplete = aves === 10;
  const isLast = currentMisterio === 4;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.topbar}>
        <TouchableOpacity testID="back-btn" onPress={() => router.back()} style={{ padding: 8 }}>
          <Ionicons name="chevron-back" size={26} color={COLORS.ink} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Santo Rosario</Text>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.label}>HOY · {misterio.days.toUpperCase()}</Text>
        <Text style={styles.mistTitle}>{misterio.name}</Text>

        <View style={styles.misterioCard}>
          <Text style={styles.misterioNum}>{m.num}º Misterio</Text>
          <Text style={styles.misterioName}>{m.title}</Text>
          {m.cite ? <Text style={styles.misterioCite}>{m.cite}</Text> : null}
        </View>

        <View style={styles.navMist}>
          <TouchableOpacity onPress={prevMisterio} disabled={currentMisterio === 0} testID="prev-misterio">
            <Ionicons name="chevron-back-circle" size={36} color={currentMisterio === 0 ? COLORS.border : COLORS.primary} />
          </TouchableOpacity>
          <Text style={styles.misterioCount}>{currentMisterio + 1} / 5</Text>
          <TouchableOpacity onPress={advance} testID="next-misterio">
            <Ionicons name="chevron-forward-circle" size={36} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.contadorLabel}>Avemarías</Text>
        <TouchableOpacity testID="ave-counter" onPress={tapAve} activeOpacity={0.8} style={[styles.counter, isComplete && styles.counterComplete]}>
          <Text style={styles.counterNum}>{aves}</Text>
          <Text style={styles.counterMax}>/ 10</Text>
        </TouchableOpacity>
        <Text style={styles.tapHint}>{isComplete ? "¡Misterio completado!" : "Toca el círculo para contar"}</Text>

        <View style={styles.beadsRow}>
          {Array.from({ length: 10 }).map((_, i) => (
            <View key={i} style={[styles.bead, i < aves && styles.beadActive]} />
          ))}
        </View>

        {isComplete ? (
          <TouchableOpacity onPress={advance} style={styles.advanceBtn} testID="advance-btn">
            <Ionicons name={isLast ? "checkmark-circle" : "arrow-forward-circle"} size={20} color={COLORS.card} />
            <Text style={styles.advanceText}>
              {isLast ? "Finalizar Rosario" : `Siguiente misterio (${currentMisterio + 2}/5)`}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={reset} style={styles.resetBtn} testID="reset-aves">
            <Ionicons name="refresh" size={16} color={COLORS.primary} />
            <Text style={styles.resetText}>Reiniciar contador</Text>
          </TouchableOpacity>
        )}

        <View style={styles.quoteBox}>
          <Text style={styles.quote}>
            "El Rosario meditado se reza con un Padre Nuestro, diez Aves Marías y un Gloria, cinco veces, meditando cada Misterio."
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  topbar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 8, paddingVertical: 4 },
  topTitle: { color: COLORS.ink, fontSize: 17, fontWeight: "700" },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  label: { color: COLORS.gold, fontSize: 11, fontWeight: "700", letterSpacing: 1.2 },
  mistTitle: { color: COLORS.ink, fontSize: 26, fontWeight: "700", marginTop: 6, marginBottom: SPACING.lg },
  misterioCard: { backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding: SPACING.lg, borderLeftWidth: 4, borderLeftColor: COLORS.primary },
  misterioNum: { color: COLORS.primary, fontWeight: "700", fontSize: 13 },
  misterioName: { color: COLORS.ink, fontSize: 19, fontWeight: "600", marginTop: 6, lineHeight: 26 },
  misterioCite: { color: COLORS.muted, fontStyle: "italic", marginTop: 6 },
  navMist: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginVertical: SPACING.lg, paddingHorizontal: SPACING.xl },
  misterioCount: { color: COLORS.ink, fontWeight: "700", fontSize: 16 },
  contadorLabel: { color: COLORS.muted, textAlign: "center", fontSize: 12, fontWeight: "700", letterSpacing: 1.2, marginTop: SPACING.md },
  counter: { alignSelf: "center", width: 140, height: 140, borderRadius: 70, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center", flexDirection: "row", marginTop: SPACING.sm },
  counterComplete: { backgroundColor: "#3D5A47" },
  counterNum: { color: COLORS.card, fontSize: 56, fontWeight: "800" },
  counterMax: { color: "rgba(255,255,255,0.7)", fontSize: 18, marginLeft: 4, alignSelf: "flex-end", marginBottom: 16 },
  tapHint: { color: COLORS.muted, textAlign: "center", marginTop: SPACING.sm, fontStyle: "italic", fontSize: 12 },
  beadsRow: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: SPACING.md },
  bead: { width: 18, height: 18, borderRadius: 9, backgroundColor: COLORS.border },
  beadActive: { backgroundColor: COLORS.gold },
  advanceBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, alignSelf: "center", marginTop: SPACING.lg, backgroundColor: COLORS.primary, paddingHorizontal: SPACING.lg, paddingVertical: 12, borderRadius: RADIUS.md },
  advanceText: { color: COLORS.card, fontWeight: "700", fontSize: 15 },
  resetBtn: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "center", marginTop: SPACING.md, padding: 8 },
  resetText: { color: COLORS.primary, fontWeight: "600" },
  quoteBox: { backgroundColor: "#FDF5EA", padding: SPACING.md, borderRadius: RADIUS.md, marginTop: SPACING.lg },
  quote: { color: COLORS.inkSoft, fontStyle: "italic", lineHeight: 22, fontSize: 14 },
});
