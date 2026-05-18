import { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Audio } from "expo-av";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

const DE_COLORES_URL = "https://customer-assets.emergentagent.com/job_guia-fe-diaria/artifacts/9gteo3nu_DE%20COLORES.mp3";

export default function DeColores() {
  const router = useRouter();
  const soundRef = useRef<Audio.Sound | null>(null);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        await Audio.setAudioModeAsync({ playsInSilentModeIOS: true, shouldDuckAndroid: true });
        const { sound } = await Audio.Sound.createAsync({ uri: DE_COLORES_URL }, { shouldPlay: true });
        soundRef.current = sound;
        sound.setOnPlaybackStatusUpdate((s: any) => {
          if (s.isLoaded) setPlaying(s.isPlaying);
          if (s.didJustFinish) setPlaying(false);
        });
        setPlaying(true);
      } catch (e) {
        console.log("De Colores err", e);
      } finally {
        setLoading(false);
      }
    })();
    return () => {
      soundRef.current?.unloadAsync().catch(() => {});
    };
  }, []);

  const toggle = async () => {
    if (!soundRef.current) return;
    if (playing) await soundRef.current.pauseAsync();
    else await soundRef.current.playAsync();
  };
  const restart = async () => {
    if (!soundRef.current) return;
    await soundRef.current.setPositionAsync(0);
    await soundRef.current.playAsync();
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.topbar}>
        <TouchableOpacity onPress={() => router.back()} testID="back-btn" style={{ padding: 8 }}>
          <Ionicons name="chevron-back" size={26} color={COLORS.card} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>De Colores</Text>
        <View style={{ width: 42 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.discWrap}>
          <View style={styles.disc}>
            <Ionicons name="musical-notes" size={64} color={COLORS.gold} />
          </View>
        </View>
        <Text style={styles.title}>¡De Colores!</Text>
        <Text style={styles.subtitle}>Himno del Cursillo · Versión completa</Text>

        {loading ? (
          <ActivityIndicator color={COLORS.gold} size="large" style={{ marginTop: 32 }} />
        ) : (
          <View style={styles.controls}>
            <TouchableOpacity onPress={restart} testID="restart-btn" style={styles.ctrlBtn}>
              <Ionicons name="play-skip-back" size={28} color={COLORS.card} />
            </TouchableOpacity>
            <TouchableOpacity onPress={toggle} testID="play-pause-btn" style={styles.playBtn}>
              <Ionicons name={playing ? "pause" : "play"} size={48} color={COLORS.primary} />
            </TouchableOpacity>
            <View style={{ width: 60 }} />
          </View>
        )}

        <Text style={styles.lyrics}>
          De colores, de colores se visten los campos en la primavera.{"\n"}
          De colores, de colores son los pajaritos que vienen de afuera.{"\n"}
          De colores, de colores es el arco iris que vemos lucir.{"\n\n"}
          Y por eso los grandes amores de muchos colores me gustan a mí.{"\n"}
          Y por eso los grandes amores de muchos colores me gustan a mí.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#5C1428" },
  topbar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 8 },
  topTitle: { color: COLORS.card, fontSize: 17, fontWeight: "700" },
  content: { flex: 1, alignItems: "center", padding: SPACING.lg },
  discWrap: { marginTop: SPACING.xl, marginBottom: SPACING.lg },
  disc: { width: 200, height: 200, borderRadius: 100, backgroundColor: "rgba(0,0,0,0.25)", alignItems: "center", justifyContent: "center", borderWidth: 4, borderColor: COLORS.gold },
  title: { color: COLORS.gold, fontSize: 38, fontWeight: "800", letterSpacing: 1 },
  subtitle: { color: "rgba(255,255,255,0.8)", fontSize: 14, marginTop: 4, fontStyle: "italic" },
  controls: { flexDirection: "row", alignItems: "center", gap: SPACING.lg, marginTop: SPACING.xl },
  ctrlBtn: { width: 60, height: 60, borderRadius: 30, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  playBtn: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.gold, alignItems: "center", justifyContent: "center" },
  lyrics: { color: "rgba(255,255,255,0.85)", textAlign: "center", marginTop: SPACING.xl, lineHeight: 22, fontStyle: "italic", paddingHorizontal: SPACING.md, fontSize: 13 },
});
