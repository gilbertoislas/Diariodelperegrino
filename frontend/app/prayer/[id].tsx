import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { PRAYERS } from "@/src/data/prayers";
import { FELICITACION_SABATINA } from "@/src/data/prayers";
import { storage } from "@/src/utils/storage";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

// Special static prayers not in PRAYERS array
const SPECIAL: Record<string, { title: string; text: string }> = {
  sabatina: { title: "Felicitación Sabatina", text: FELICITACION_SABATINA },
  santisimo: {
    title: "Visita al Santísimo",
    text: "¿Cómo hablas con el amigo? Con naturalidad y sencillez. Así háblale ahora al Señor: cuéntale tus cosas, tus ilusiones, tus necesidades y problemas... confía en Él. Sabes que te escucha con interés, con amor.\n\nPorque te quiere, porque lo necesitas, porque es tu Amigo, quiso quedarse en el Sagrario entre nosotros. La Eucaristía, que es el centro de la vida litúrgica, ha de ser también el centro de tu piedad. Pero hay que escucharlo, porque Él nos habla a través de los acontecimientos de la vida diaria y de los hermanos. Él tiene palabra de Verdad y de Vida.\n\nAnte la presencia real del Maestro, del Señor, de tu Amigo, ábrele tu corazón. Pídele por todos.",
  },
  horaapostolica: {
    title: "Hora Apostólica",
    text: "Señor Jesucristo: queremos CONOCERTE, queremos AMARTE, queremos AYUDARTE, queremos SUFRIR por Ti, queremos VIVIR en Ti.\n\nQueremos ser tuyos, Señor, los tuyos de veras: los que no duden, los que no titubeen, los que no se desalienten, los que no conozcan las medias tintas ni las posturas ambiguas, los que lo den todo antes de traicionarte.\n\nEn esta Hora Apostólica, en amigable intimidad, te rogamos que nos ENSEÑES, que nos FORMES, que nos VENZAS, y nos ENCIENDAS en santa valentía y en afanes apostólicos.\n\n¡Sagrado Corazón de Cristo Rey! Míranos a tus plantas, adorando tu grandeza divina. Queremos tener el alma vestida siempre de gracia. Danos fuerza para llevar la Cruz mientras nos dure la vida. Aunque todos a nuestro alrededor sean cobardes, queremos Señor, ir contra corriente detrás de Ti, que eres el Camino, la Verdad y la Vida. Amén.",
  },
};

const FONT_SIZES = { sm: 15, md: 17, lg: 20 };

export default function PrayerDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [fav, setFav] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [fontSize, setFontSize] = useState<"sm" | "md" | "lg">("md");

  const prayer = PRAYERS.find((p) => p.id === id) || (id && SPECIAL[id] ? { id, ...SPECIAL[id], category: "" } : null);

  useEffect(() => {
    (async () => {
      const favs = (await storage.getItem<string[]>("favorites", [])) ?? [];
      setFav(favs.includes(id as string));
      const done = (await storage.getItem<string[]>("completed", [])) ?? [];
      setCompleted(done.includes(id as string));
      const f = (await storage.getItem<string>("pref_fontsize", "md")) ?? "md";
      setFontSize(f as any);
    })();
  }, [id]);

  if (!prayer) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={{ padding: 20 }}>Oración no encontrada.</Text>
      </SafeAreaView>
    );
  }

  const toggleFav = async () => {
    const favs = (await storage.getItem<string[]>("favorites", [])) ?? [];
    const next = fav ? favs.filter((x) => x !== id) : [...favs, id as string];
    await storage.setItem("favorites", next);
    setFav(!fav);
  };

  const toggleDone = async () => {
    const done = (await storage.getItem<string[]>("completed", [])) ?? [];
    const next = completed ? done.filter((x) => x !== id) : [...done, id as string];
    await storage.setItem("completed", next);
    setCompleted(!completed);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.topbar}>
        <TouchableOpacity testID="back-btn" onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="chevron-back" size={26} color={COLORS.ink} />
        </TouchableOpacity>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <TouchableOpacity testID="fav-btn" onPress={toggleFav} style={styles.iconBtn}>
            <Ionicons name={fav ? "heart" : "heart-outline"} size={24} color={fav ? COLORS.primary : COLORS.ink} />
          </TouchableOpacity>
          <TouchableOpacity testID="done-btn" onPress={toggleDone} style={styles.iconBtn}>
            <Ionicons
              name={completed ? "checkmark-circle" : "checkmark-circle-outline"}
              size={24}
              color={completed ? COLORS.accent : COLORS.ink}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{prayer.title}</Text>
        <View style={styles.divider} />
        <Text style={[styles.body, { fontSize: FONT_SIZES[fontSize] }]}>{prayer.text}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  topbar: { flexDirection: "row", justifyContent: "space-between", padding: SPACING.sm, paddingHorizontal: SPACING.md },
  iconBtn: { padding: 8 },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  title: { color: COLORS.ink, fontSize: 28, fontWeight: "700", marginBottom: SPACING.sm },
  divider: { height: 2, width: 48, backgroundColor: COLORS.gold, marginBottom: SPACING.lg },
  body: { color: COLORS.ink, lineHeight: 28 },
});
