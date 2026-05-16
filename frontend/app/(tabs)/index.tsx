import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

const BACKEND = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function Home() {
  const router = useRouter();
  const [moment, setMoment] = useState<string>("mañana");
  const [prayerId, setPrayerId] = useState<string>("ofrecimiento_obras");
  const [gospel, setGospel] = useState<{ title: string; reference: string; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const p = await fetch(`${BACKEND}/api/prayer-of-the-day`).then((r) => r.json());
      setMoment(p.moment);
      setPrayerId(p.prayer_id);
      const g = await fetch(`${BACKEND}/api/gospel/today`).then((r) => r.json());
      setGospel(g);
    } catch (e) {
      console.log("home load err", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const today = new Date().toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" });

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={COLORS.primary} />}
      >
        <View style={styles.header}>
          <Text style={styles.date}>{today.charAt(0).toUpperCase() + today.slice(1)}</Text>
          <Text style={styles.greeting}>Guía del Peregrino</Text>
          <Text style={styles.subtitle}>Paz y bien, hermano.</Text>
        </View>

        <TouchableOpacity
          testID="prayer-of-day-card"
          style={styles.heroCard}
          activeOpacity={0.9}
          onPress={() => router.push(`/prayer/${prayerId}`)}
        >
          <View style={styles.heroBadge}>
            <Ionicons name="sunny" size={14} color={COLORS.gold} />
            <Text style={styles.heroBadgeText}>ORACIÓN DE LA {moment.toUpperCase()}</Text>
          </View>
          <Text style={styles.heroTitle}>
            {moment === "mañana" ? "Ofrecimiento de Obras" : moment === "tarde" ? "Ángelus" : "Oraciones de la Noche"}
          </Text>
          <Text style={styles.heroSubtitle}>Toca para comenzar tu oración</Text>
          <View style={styles.heroFooter}>
            <Ionicons name="arrow-forward" size={20} color={COLORS.card} />
          </View>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Evangelio del día</Text>
        <View style={styles.gospelCard}>
          {gospel ? (
            <>
              <Text style={styles.gospelRef}>{gospel.reference}</Text>
              <Text style={styles.gospelText} numberOfLines={5}>
                {gospel.text}
              </Text>
            </>
          ) : (
            <Text style={styles.gospelText}>Cargando lectura...</Text>
          )}
        </View>

        <Text style={styles.sectionTitle}>Acceso rápido</Text>
        <View style={styles.quickGrid}>
          <QuickCard icon="flower" label="Rosario" onPress={() => router.push("/rosario")} testID="quick-rosario" />
          <QuickCard icon="git-branch" label="Vía Crucis" onPress={() => router.push("/viacrucis")} testID="quick-viacrucis" />
          <QuickCard icon="moon" label="Examen" onPress={() => router.push("/examen")} testID="quick-examen" />
          <QuickCard icon="lock-closed" label="Tripié" onPress={() => router.push("/tripie")} testID="quick-tripie" />
        </View>

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function QuickCard({ icon, label, onPress, testID }: any) {
  return (
    <TouchableOpacity testID={testID} style={styles.quickCard} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.quickIconWrap}>
        <Ionicons name={icon} size={22} color={COLORS.primary} />
      </View>
      <Text style={styles.quickLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  header: { marginBottom: SPACING.lg },
  date: { color: COLORS.muted, fontSize: 13, marginBottom: 4, letterSpacing: 0.5 },
  greeting: { color: COLORS.ink, fontSize: 28, fontWeight: "700", letterSpacing: -0.5 },
  subtitle: { color: COLORS.inkSoft, fontSize: 15, marginTop: 4, fontStyle: "italic" },
  heroCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    shadowColor: COLORS.primaryDark,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 4,
  },
  heroBadge: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: SPACING.sm },
  heroBadgeText: { color: COLORS.gold, fontSize: 11, fontWeight: "700", letterSpacing: 1 },
  heroTitle: { color: COLORS.card, fontSize: 24, fontWeight: "700", marginBottom: 4 },
  heroSubtitle: { color: "rgba(255,255,255,0.75)", fontSize: 14 },
  heroFooter: { marginTop: SPACING.md, alignSelf: "flex-end" },
  sectionTitle: {
    color: COLORS.ink,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginBottom: SPACING.sm,
    marginTop: SPACING.md,
    textTransform: "uppercase",
  },
  gospelCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.gold,
    marginBottom: SPACING.md,
  },
  gospelRef: { color: COLORS.primary, fontWeight: "700", fontSize: 13, marginBottom: 6 },
  gospelText: { color: COLORS.inkSoft, fontSize: 14, lineHeight: 21 },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: SPACING.sm },
  quickCard: {
    width: "47%",
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FDF5EA",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  quickLabel: { color: COLORS.ink, fontSize: 14, fontWeight: "600" },
});
