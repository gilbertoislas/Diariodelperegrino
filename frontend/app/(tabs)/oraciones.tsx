import { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { PRAYERS } from "@/src/data/prayers";
import { JESUS_IMAGE } from "@/src/data/images";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

const CATEGORIES = [
  { id: "all", label: "Todas" },
  { id: "meditacion", label: "Meditación" },
  { id: "manana", label: "Mañana" },
  { id: "noche", label: "Noche" },
  { id: "basicas", label: "Básicas" },
  { id: "eucaristia", label: "Eucaristía" },
  { id: "gracias", label: "Gracias" },
];

export default function Oraciones() {
  const router = useRouter();
  const [cat, setCat] = useState("all");

  const filtered = cat === "all" ? PRAYERS : PRAYERS.filter((p) => p.category === cat);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.heroBanner}>
        <Image source={{ uri: JESUS_IMAGE }} style={styles.heroImg} resizeMode="cover" />
        <View style={styles.heroOverlay} />
        <View style={styles.heroContent}>
          <Text style={styles.heroLabel}>SEÑOR, ENSÉÑANOS A ORAR</Text>
          <Text style={styles.title}>Oraciones</Text>
          <Text style={styles.subtitle}>Que sean tu compañía cada día</Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {CATEGORIES.map((c) => (
          <TouchableOpacity
            key={c.id}
            testID={`cat-${c.id}`}
            onPress={() => setCat(c.id)}
            style={[styles.chip, cat === c.id && styles.chipActive]}
          >
            <Text style={[styles.chipText, cat === c.id && styles.chipTextActive]}>{c.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.list}>
        {filtered.map((p) => (
          <TouchableOpacity
            key={p.id}
            testID={`prayer-${p.id}`}
            style={styles.row}
            onPress={() => router.push(`/prayer/${p.id}`)}
          >
            <View style={styles.rowIcon}>
              <Ionicons name="book-outline" size={20} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{p.title}</Text>
              <Text style={styles.rowPreview} numberOfLines={1}>
                {p.text.substring(0, 60)}...
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.muted} />
          </TouchableOpacity>
        ))}
        <View style={{ height: SPACING.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: { padding: SPACING.lg, paddingBottom: SPACING.sm },
  title: { color: COLORS.ink, fontSize: 28, fontWeight: "700" },
  subtitle: { color: COLORS.inkSoft, fontSize: 14, marginTop: 4, fontStyle: "italic" },
  chips: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm, gap: 8 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { color: COLORS.ink, fontSize: 13, fontWeight: "600" },
  chipTextActive: { color: COLORS.card },
  list: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.sm },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FDF5EA",
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
  },
  rowTitle: { color: COLORS.ink, fontSize: 16, fontWeight: "600" },
  rowPreview: { color: COLORS.muted, fontSize: 12, marginTop: 2 },
  heroBanner: { height: 160, position: "relative", overflow: "hidden", backgroundColor: COLORS.primary, marginBottom: SPACING.sm },
  heroImg: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%", opacity: 0.55 },
  heroOverlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(58, 25, 30, 0.55)" },
  heroContent: { position: "absolute", left: 0, right: 0, bottom: 0, padding: SPACING.lg },
  heroLabel: { color: "#F8E6B8", fontSize: 11, fontWeight: "800", letterSpacing: 1.4, marginBottom: 4 },
});
