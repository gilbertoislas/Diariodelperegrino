import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

const ITEMS = [
  { id: "misa", title: "La Santa Misa", subtitle: "Paso a paso: ritos, palabra, eucaristía", icon: "book", route: "/misa" },
  { id: "rosario", title: "Santo Rosario", subtitle: "Misterios del día • Audio guiado", icon: "flower", route: "/rosario" },
  { id: "viacrucis", title: "Vía Crucis", subtitle: "Las 14 estaciones", icon: "git-branch", route: "/viacrucis" },
  { id: "sabatina", title: "Felicitación Sabatina", subtitle: "A la Virgen Inmaculada", icon: "star", route: "/prayer/sabatina" },
  { id: "santisimo", title: "Visita al Santísimo", subtitle: "Modo silencio contemplativo", icon: "flame", route: "/prayer/santisimo" },
  { id: "examen", title: "Examen de Conciencia", subtitle: "Diario espiritual", icon: "moon", route: "/examen" },
  { id: "confesion", title: "Confesión", subtitle: "Examen para confesarme: Dios · Prójimo · Uno mismo", icon: "shield-checkmark", route: "/confesion" },
  { id: "vida-apostolica", title: "Vida Apostólica", subtitle: "Hora Apostólica · Retos espirituales", icon: "leaf", route: "/vida-apostolica" },
  { id: "horaapostolica", title: "Hora Apostólica", subtitle: "Lectura guiada", icon: "compass", route: "/prayer/horaapostolica" },
];

export default function Devociones() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Devociones</Text>
        <Text style={styles.subtitle}>El corazón que se entrega encuentra al Señor</Text>

        <View style={styles.grid}>
          {ITEMS.map((it) => (
            <TouchableOpacity
              key={it.id}
              testID={`dev-${it.id}`}
              style={styles.card}
              onPress={() => router.push(it.route as any)}
              activeOpacity={0.85}
            >
              <View style={styles.iconWrap}>
                <Ionicons name={it.icon as any} size={26} color={COLORS.gold} />
              </View>
              <Text style={styles.cardTitle}>{it.title}</Text>
              <Text style={styles.cardSubtitle}>{it.subtitle}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  title: { color: COLORS.ink, fontSize: 28, fontWeight: "700" },
  subtitle: { color: COLORS.inkSoft, fontSize: 14, marginTop: 4, fontStyle: "italic", marginBottom: SPACING.lg },
  grid: { gap: SPACING.sm },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#FAF1DD",
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { color: COLORS.ink, fontSize: 16, fontWeight: "700" },
  cardSubtitle: { color: COLORS.muted, fontSize: 12, marginTop: 2 },
});
