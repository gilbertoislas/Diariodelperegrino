import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

const BACKEND = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function MeditacionDiaria() {
  const router = useRouter();
  const [m, setM] = useState<any>(null);

  useEffect(() => {
    fetch(`${BACKEND}/api/meditacion-diaria`).then((r) => r.json()).then(setM).catch(() => {});
  }, []);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.topbar}>
        <TouchableOpacity onPress={() => router.back()} testID="back-btn" style={{ padding: 8 }}>
          <Ionicons name="chevron-back" size={26} color={COLORS.ink} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Meditación diaria</Text>
        <View style={{ width: 42 }} />
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        {m ? (
          <>
            <Text style={styles.label}>{m.date} · VATICANO</Text>
            <Text style={styles.title}>{m.title}</Text>
            <Text style={styles.ref}>{m.reference}</Text>
            <View style={styles.divider} />
            <Text style={styles.body}>{m.text}</Text>

            <TouchableOpacity style={styles.sourceBox} onPress={() => Linking.openURL(m.source_url)}>
              <Ionicons name="link" size={16} color={COLORS.primary} />
              <Text style={styles.sourceText}>{m.source}</Text>
              <Ionicons name="open-outline" size={14} color={COLORS.muted} />
            </TouchableOpacity>
          </>
        ) : (
          <Text style={styles.body}>Cargando...</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  topbar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 8 },
  topTitle: { color: COLORS.ink, fontSize: 17, fontWeight: "700" },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  label: { color: COLORS.gold, fontSize: 11, fontWeight: "700", letterSpacing: 1.5 },
  title: { color: COLORS.ink, fontSize: 26, fontWeight: "700", marginTop: 6 },
  ref: { color: COLORS.primary, fontWeight: "700", marginTop: 4, fontStyle: "italic" },
  divider: { height: 2, width: 48, backgroundColor: COLORS.gold, marginVertical: SPACING.md },
  body: { color: COLORS.ink, fontSize: 17, lineHeight: 28 },
  sourceBox: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: SPACING.lg, padding: SPACING.md, backgroundColor: COLORS.card, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border },
  sourceText: { flex: 1, color: COLORS.primary, fontSize: 13, fontWeight: "600" },
});
