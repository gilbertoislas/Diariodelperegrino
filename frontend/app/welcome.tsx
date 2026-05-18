import { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Image, Animated, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { lock } from "@/src/utils/auth";
import { COLORS, SPACING } from "@/src/theme";

// Sacred Heart of Jesus — public domain image (Wikimedia)
const JESUS_IMG = "https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Christus_Pantokrator_Sinai.jpg/600px-Christus_Pantokrator_Sinai.jpg";

const DARK_GREEN = "#0F2A1F";
const DARK_GREEN_2 = "#1A3D2C";

export default function Welcome() {
  const router = useRouter();
  const { name, cursillo } = useLocalSearchParams<{ name?: string; cursillo?: string }>();
  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    lock().catch(() => {});

    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 900, useNativeDriver: true }),
    ]).start();

    const t = setTimeout(() => {
      router.replace("/(tabs)");
    }, 5000);
    return () => clearTimeout(t);
  }, []);

  return (
    <View style={styles.root}>
      {/* Layered green gradient with gold accents */}
      <View style={styles.bgLayer1} />
      <View style={styles.bgLayer2} />
      <View style={styles.bgGoldGlow} />

      <SafeAreaView style={{ flex: 1 }}>
        <Animated.View style={[styles.content, { opacity: fade, transform: [{ translateY: slide }] }]}>
          <View style={styles.imageWrap}>
            <View style={styles.imageRing} />
            <Image
              source={{ uri: JESUS_IMG }}
              style={styles.image}
              resizeMode="cover"
            />
          </View>

          <Text style={styles.welcomeLabel}>BIENVENIDO</Text>
          <Text style={styles.userName}>{name || "Peregrino"}</Text>

          {cursillo ? (
            <View style={styles.cursilloBadge}>
              <Text style={styles.cursilloText}>✦  CURSILLO #{cursillo}  ✦</Text>
            </View>
          ) : null}

          <View style={styles.divider} />

          <Text style={styles.deColores}>¡De Colores!</Text>
          <Text style={styles.tagline}>"Cristo cuenta contigo... ¡Cuenta con Cristo!"</Text>

          <Text style={styles.appName}>DIARIO DEL PEREGRINO</Text>
        </Animated.View>

        <TouchableOpacity testID="skip-welcome" onPress={() => router.replace("/(tabs)")} style={styles.skip}>
          <Text style={styles.skipText}>Continuar →</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
}

const GOLD = "#D9B871";

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: DARK_GREEN },
  bgLayer1: { ...StyleSheet.absoluteFillObject, backgroundColor: DARK_GREEN_2, opacity: 0.6 },
  bgLayer2: { position: "absolute", top: -100, left: -100, right: -100, height: 400, backgroundColor: "#1F4D38", opacity: 0.4, borderRadius: 999 },
  bgGoldGlow: { position: "absolute", bottom: -120, left: -80, right: -80, height: 320, backgroundColor: GOLD, opacity: 0.06, borderRadius: 999 },
  content: { flex: 1, alignItems: "center", justifyContent: "center", padding: SPACING.lg },
  imageWrap: { width: 160, height: 160, borderRadius: 80, marginBottom: SPACING.xl, alignItems: "center", justifyContent: "center" },
  imageRing: { position: "absolute", width: 168, height: 168, borderRadius: 84, borderWidth: 2, borderColor: GOLD, opacity: 0.55 },
  image: { width: 150, height: 150, borderRadius: 75, borderWidth: 3, borderColor: GOLD },
  welcomeLabel: { color: "rgba(217,184,113,0.9)", fontSize: 14, fontWeight: "600", letterSpacing: 6, marginTop: 4 },
  userName: { color: "#FFFFFF", fontSize: 38, fontWeight: "800", textAlign: "center", marginTop: 8, marginBottom: SPACING.md, letterSpacing: 0.5 },
  cursilloBadge: { paddingHorizontal: 18, paddingVertical: 8, backgroundColor: "rgba(217,184,113,0.12)", borderRadius: 999, borderWidth: 1, borderColor: GOLD },
  cursilloText: { color: GOLD, fontWeight: "700", fontSize: 13, letterSpacing: 2 },
  divider: { width: 50, height: 1, backgroundColor: GOLD, marginVertical: SPACING.xl, opacity: 0.5 },
  deColores: { color: GOLD, fontSize: 42, fontWeight: "800", textAlign: "center", letterSpacing: 1 },
  tagline: { color: "rgba(255,255,255,0.72)", fontSize: 14, fontStyle: "italic", textAlign: "center", marginTop: SPACING.md, paddingHorizontal: SPACING.lg, lineHeight: 22 },
  appName: { color: "rgba(255,255,255,0.45)", fontSize: 11, letterSpacing: 4, marginTop: SPACING.xxl },
  skip: { position: "absolute", bottom: 32, right: 20, padding: 12 },
  skipText: { color: "rgba(255,255,255,0.72)", fontSize: 14, fontWeight: "600" },
});
