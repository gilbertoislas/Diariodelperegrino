import { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { VIA_CRUCIS_ESTACIONES } from "@/src/data/prayers";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

export default function ViaCrucis() {
  const router = useRouter();
  const [idx, setIdx] = useState(0);
  const e = VIA_CRUCIS_ESTACIONES[idx];

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.topbar}>
        <TouchableOpacity onPress={() => router.back()} testID="back-btn" style={{ padding: 8 }}>
          <Ionicons name="chevron-back" size={26} color={COLORS.ink} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Vía Crucis</Text>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.label}>ESTACIÓN {e.num} DE 14</Text>
        <Text style={styles.title}>{e.title}</Text>
        <View style={styles.divider} />
        <Text style={styles.body}>{e.text}</Text>
        <View style={styles.respBox}>
          <Text style={styles.resp}>Adorámoste, Cristo, y te bendecimos.</Text>
          <Text style={styles.respB}>Que por tu Santa Cruz redimiste al mundo y a mí pecador.</Text>
        </View>
      </ScrollView>

      <View style={styles.nav}>
        <TouchableOpacity
          testID="prev-estacion"
          onPress={() => setIdx((i) => Math.max(0, i - 1))}
          disabled={idx === 0}
          style={[styles.navBtn, idx === 0 && styles.navDisabled]}
        >
          <Ionicons name="chevron-back" size={20} color={COLORS.card} />
          <Text style={styles.navText}>Anterior</Text>
        </TouchableOpacity>
        <Text style={styles.progress}>{idx + 1} / 14</Text>
        <TouchableOpacity
          testID="next-estacion"
          onPress={() => setIdx((i) => Math.min(13, i + 1))}
          disabled={idx === 13}
          style={[styles.navBtn, idx === 13 && styles.navDisabled]}
        >
          <Text style={styles.navText}>Siguiente</Text>
          <Ionicons name="chevron-forward" size={20} color={COLORS.card} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  topbar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 8 },
  topTitle: { color: COLORS.ink, fontSize: 17, fontWeight: "700" },
  scroll: { padding: SPACING.lg, paddingBottom: 100 },
  label: { color: COLORS.gold, fontSize: 11, fontWeight: "700", letterSpacing: 1.5 },
  title: { color: COLORS.ink, fontSize: 24, fontWeight: "700", marginTop: 6 },
  divider: { height: 2, width: 48, backgroundColor: COLORS.primary, marginVertical: SPACING.md },
  body: { color: COLORS.ink, fontSize: 17, lineHeight: 28 },
  respBox: { backgroundColor: COLORS.card, padding: SPACING.md, borderRadius: RADIUS.md, marginTop: SPACING.lg, borderWidth: 1, borderColor: COLORS.border },
  resp: { color: COLORS.primary, fontWeight: "700", fontSize: 14 },
  respB: { color: COLORS.inkSoft, fontStyle: "italic", marginTop: 4, fontSize: 14 },
  nav: { position: "absolute", bottom: 0, left: 0, right: 0, flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: SPACING.md, backgroundColor: COLORS.card, borderTopWidth: 1, borderTopColor: COLORS.border },
  navBtn: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: COLORS.primary, paddingHorizontal: 14, paddingVertical: 10, borderRadius: RADIUS.md },
  navDisabled: { backgroundColor: COLORS.border },
  navText: { color: COLORS.card, fontWeight: "700" },
  progress: { color: COLORS.ink, fontWeight: "700" },
});
