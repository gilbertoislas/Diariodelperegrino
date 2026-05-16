import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Audio } from "expo-av";
import { PRAYERS } from "@/src/data/prayers";
import { FELICITACION_SABATINA } from "@/src/data/prayers";
import { storage } from "@/src/utils/storage";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

const BACKEND = process.env.EXPO_PUBLIC_BACKEND_URL;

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
  const [loading, setLoading] = useState(false);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [playing, setPlaying] = useState(false);
  const [voice, setVoice] = useState<"female" | "male">("female");
  const [fontSize, setFontSize] = useState<"sm" | "md" | "lg">("md");

  const prayer = PRAYERS.find((p) => p.id === id) || (id && SPECIAL[id] ? { id, ...SPECIAL[id], category: "" } : null);

  useEffect(() => {
    (async () => {
      const favs = (await storage.getItem<string[]>("favorites", [])) ?? [];
      setFav(favs.includes(id as string));
      const done = (await storage.getItem<string[]>("completed", [])) ?? [];
      setCompleted(done.includes(id as string));
      const v = (await storage.getItem<string>("pref_voice", "female")) ?? "female";
      setVoice(v as any);
      const f = (await storage.getItem<string>("pref_fontsize", "md")) ?? "md";
      setFontSize(f as any);
    })();
    return () => {
      sound?.unloadAsync();
    };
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

  const playAudio = async () => {
    if (playing && sound) {
      await sound.pauseAsync();
      setPlaying(false);
      return;
    }
    if (sound) {
      await sound.playAsync();
      setPlaying(true);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND}/api/tts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: prayer.text, voice }),
      });
      const data = await res.json();
      if (!data.audio_base64) throw new Error("No audio");
      const uri = `data:${data.mime};base64,${data.audio_base64}`;
      const { sound: snd } = await Audio.Sound.createAsync({ uri }, { shouldPlay: true });
      snd.setOnPlaybackStatusUpdate((status: any) => {
        if (status.didJustFinish) setPlaying(false);
      });
      setSound(snd);
      setPlaying(true);
    } catch (e) {
      console.log("TTS error", e);
    } finally {
      setLoading(false);
    }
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

      <View style={styles.player}>
        <TouchableOpacity testID="audio-btn" onPress={playAudio} style={styles.playBtn} disabled={loading}>
          {loading ? (
            <ActivityIndicator color={COLORS.card} />
          ) : (
            <Ionicons name={playing ? "pause" : "play"} size={24} color={COLORS.card} />
          )}
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.playerTitle}>Modo escucha</Text>
          <Text style={styles.playerSub}>Voz {voice === "female" ? "femenina" : "masculina"}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  topbar: { flexDirection: "row", justifyContent: "space-between", padding: SPACING.sm, paddingHorizontal: SPACING.md },
  iconBtn: { padding: 8 },
  scroll: { padding: SPACING.lg, paddingBottom: 120 },
  title: { color: COLORS.ink, fontSize: 28, fontWeight: "700", marginBottom: SPACING.sm },
  divider: { height: 2, width: 48, backgroundColor: COLORS.gold, marginBottom: SPACING.lg },
  body: { color: COLORS.ink, lineHeight: 28, fontFamily: undefined },
  player: {
    position: "absolute",
    bottom: 0, left: 0, right: 0,
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  playBtn: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: COLORS.primary,
    alignItems: "center", justifyContent: "center",
  },
  playerTitle: { color: COLORS.ink, fontWeight: "700", fontSize: 15 },
  playerSub: { color: COLORS.muted, fontSize: 12 },
});
