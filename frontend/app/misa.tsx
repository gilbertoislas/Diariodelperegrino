import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

const MISA_STEPS = [
  {
    id: "ritos",
    title: "Ritos Iniciales",
    items: [
      { l: "S", t: "En el nombre del Padre, y del Hijo, y del Espíritu Santo." },
      { l: "T", t: "Amén." },
      { l: "S", t: "La gracia de nuestro Señor Jesucristo, el amor del Padre y la comunión del Espíritu Santo estén con todos ustedes." },
      { l: "T", t: "Y con tu espíritu." },
      { l: "T", t: "Yo confieso ante Dios todopoderoso y ante ustedes, hermanos, que he pecado mucho de pensamiento, palabra, obra y omisión. Por mi culpa, por mi culpa, por mi gran culpa." },
    ],
  },
  {
    id: "palabra",
    title: "Liturgia de la Palabra",
    items: [
      { l: "L", t: "Palabra de Dios." },
      { l: "T", t: "Te alabamos, Señor." },
      { l: "S", t: "Lectura del Santo Evangelio según San N." },
      { l: "T", t: "Gloria a Ti, Señor." },
      { l: "T", t: "Creo en un solo Dios, Padre todopoderoso, Creador del cielo y de la tierra..." },
    ],
  },
  {
    id: "eucaristica",
    title: "Liturgia Eucarística",
    items: [
      { l: "S", t: "Bendito seas, Señor, Dios del universo, por este pan, fruto de la tierra y del trabajo del hombre." },
      { l: "T", t: "Bendito seas por siempre, Señor." },
      { l: "S", t: "Santo, Santo, Santo es el Señor, Dios del Universo. Llenos están el cielo y la tierra de tu gloria." },
      { l: "S", t: "Tomad y comed todos de él, porque esto es mi cuerpo, que será entregado por vosotros." },
      { l: "S", t: "Tomad y bebed todos de él, porque éste es el cáliz de mi sangre, sangre de la alianza nueva y eterna." },
      { l: "T", t: "Anunciamos tu muerte, proclamamos tu resurrección. ¡Ven, Señor Jesús!" },
    ],
  },
  {
    id: "comunion",
    title: "Rito de la Comunión",
    items: [
      { l: "T", t: "Padre nuestro, que estás en el cielo..." },
      { l: "S", t: "La paz del Señor esté siempre con ustedes." },
      { l: "T", t: "Y con tu espíritu." },
      { l: "T", t: "Cordero de Dios, que quitas el pecado del mundo, ten piedad de nosotros." },
      { l: "S", t: "Éste es el Cordero de Dios, que quita el pecado del mundo. Dichosos los invitados a la cena del Señor." },
      { l: "T", t: "Señor, no soy digno de que entres en mi casa, pero una palabra tuya bastará para sanarme." },
    ],
  },
  {
    id: "despedida",
    title: "Rito de Despedida",
    items: [
      { l: "S", t: "El Señor esté con ustedes." },
      { l: "T", t: "Y con tu espíritu." },
      { l: "S", t: "La bendición de Dios todopoderoso, Padre, Hijo y Espíritu Santo, descienda sobre ustedes." },
      { l: "T", t: "Amén." },
      { l: "S", t: "Pueden ir en paz. La misa ha terminado." },
      { l: "T", t: "Demos gracias a Dios." },
    ],
  },
];

export default function Misa() {
  const router = useRouter();
  const { step } = useLocalSearchParams<{ step?: string }>();
  const idx = step ? parseInt(step) : 0;
  const current = MISA_STEPS[idx] || MISA_STEPS[0];

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.topbar}>
        <TouchableOpacity onPress={() => router.back()} testID="back-btn" style={{ padding: 8 }}>
          <Ionicons name="chevron-back" size={26} color={COLORS.ink} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Santa Misa</Text>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <TouchableOpacity testID="lecturas-card" style={styles.lecturasCard} activeOpacity={0.85} onPress={() => router.push("/evangelio")}>
          <View style={styles.lecturasIcon}>
            <Ionicons name="book" size={22} color={COLORS.gold} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.lecturasLabel}>LECTURAS DEL DÍA</Text>
            <Text style={styles.lecturasTitle}>Evangelio · Liturgia de hoy</Text>
            <Text style={styles.lecturasSub}>Toca para abrir las lecturas completas</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.card} />
        </TouchableOpacity>

        <Text style={styles.label}>PASO {idx + 1} DE {MISA_STEPS.length}</Text>
        <Text style={styles.title}>{current.title}</Text>
        <View style={styles.divider} />

        {current.items.map((it, i) => (
          <View key={i} style={[styles.item, it.l === "T" && styles.itemAll]}>
            <View style={[styles.tag, it.l === "T" && styles.tagAll]}>
              <Text style={styles.tagText}>{it.l === "S" ? "Sacerdote" : it.l === "T" ? "Todos" : "Lector"}</Text>
            </View>
            <Text style={[styles.itemText, it.l === "T" && styles.itemTextAll]}>{it.t}</Text>
          </View>
        ))}

        <View style={styles.stepsNav}>
          {MISA_STEPS.map((s, i) => (
            <TouchableOpacity
              key={s.id}
              testID={`misa-step-${i}`}
              onPress={() => router.setParams({ step: String(i) })}
              style={[styles.stepChip, i === idx && styles.stepChipActive]}
            >
              <Text style={[styles.stepChipText, i === idx && styles.stepChipTextActive]}>{i + 1}</Text>
            </TouchableOpacity>
          ))}
        </View>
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
  divider: { height: 2, width: 48, backgroundColor: COLORS.primary, marginVertical: SPACING.md },
  item: { backgroundColor: COLORS.card, padding: SPACING.md, borderRadius: RADIUS.md, marginBottom: SPACING.sm, borderLeftWidth: 3, borderLeftColor: COLORS.muted },
  itemAll: { borderLeftColor: COLORS.primary, backgroundColor: "#FDF5EA" },
  tag: { alignSelf: "flex-start", backgroundColor: COLORS.bg, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, marginBottom: 6 },
  tagAll: { backgroundColor: COLORS.primary },
  tagText: { fontSize: 10, fontWeight: "700", color: COLORS.inkSoft, letterSpacing: 0.5 },
  itemText: { color: COLORS.ink, fontSize: 15, lineHeight: 22 },
  itemTextAll: { fontWeight: "600" },
  stepsNav: { flexDirection: "row", justifyContent: "center", gap: 8, marginTop: SPACING.xl },
  stepChip: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.card, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: COLORS.border },
  stepChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  stepChipText: { color: COLORS.ink, fontWeight: "700" },
  stepChipTextActive: { color: COLORS.card },
});
