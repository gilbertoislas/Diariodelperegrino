import { useEffect, useRef } from "react";
import { View, Text, StyleSheet, ImageBackground, Animated, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

const BG_IMAGE = "https://images.unsplash.com/photo-1473177104440-ffee2f376098?w=1200&q=80";
// Catholic stained glass / church interior image

export default function Welcome() {
  const router = useRouter();
  const { name, cursillo } = useLocalSearchParams<{ name?: string; cursillo?: string }>();
  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    // Auto-lock session on app open so Examen/Tripié always require password
    lock();

    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 800, useNativeDriver: true }),
    ]).start();

    const t = setTimeout(() => {
      router.replace("/(tabs)");
    }, 4500);
    return () => clearTimeout(t);
  }, []);

  return (
    <View style={styles.root}>
      <ImageBackground source={{ uri: BG_IMAGE }} style={styles.bg} resizeMode="cover">
        <View style={styles.overlay} />
        <SafeAreaView style={{ flex: 1 }}>
          <Animated.View style={[styles.content, { opacity: fade, transform: [{ translateY: slide }] }]}>
            <View style={styles.crossWrap}>
              <Ionicons name="add" size={28} color={COLORS.gold} style={{ position: "absolute", transform: [{ rotate: "0deg" }] }} />
              <View style={styles.crossV} />
              <View style={styles.crossH} />
            </View>

            <Text style={styles.greeting}>Bienvenido</Text>
            <Text style={styles.userName}>{name || "Peregrino"}</Text>

            {cursillo ? (
              <View style={styles.cursilloBadge}>
                <Ionicons name="star" size={14} color={COLORS.gold} />
                <Text style={styles.cursilloText}>Cursillo #{cursillo}</Text>
                <Ionicons name="star" size={14} color={COLORS.gold} />
              </View>
            ) : null}

            <View style={styles.divider} />

            <Text style={styles.deColores}>¡De Colores! 🌈</Text>
            <Text style={styles.tagline}>"Cristo cuenta contigo... ¡Cuenta con Cristo!"</Text>

            <Text style={styles.appName}>Guía del Peregrino</Text>
          </Animated.View>

          <TouchableOpacity testID="skip-welcome" onPress={() => router.replace("/(tabs)")} style={styles.skip}>
            <Text style={styles.skipText}>Continuar →</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.primaryDark },
  bg: { flex: 1, width: "100%", height: "100%" },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(26, 16, 20, 0.78)" },
  content: { flex: 1, alignItems: "center", justifyContent: "center", padding: SPACING.lg },
  crossWrap: { width: 80, height: 80, alignItems: "center", justifyContent: "center", marginBottom: SPACING.lg },
  crossV: { position: "absolute", width: 6, height: 64, backgroundColor: COLORS.gold, borderRadius: 3 },
  crossH: { position: "absolute", width: 36, height: 6, backgroundColor: COLORS.gold, borderRadius: 3, top: 18 },
  greeting: { color: "rgba(255,255,255,0.85)", fontSize: 18, fontWeight: "400", letterSpacing: 4, textTransform: "uppercase" },
  userName: { color: "#FFFFFF", fontSize: 42, fontWeight: "800", textAlign: "center", marginTop: 8, marginBottom: SPACING.md },
  cursilloBadge: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: "rgba(201,169,97,0.18)", borderRadius: 999, borderWidth: 1, borderColor: COLORS.gold },
  cursilloText: { color: COLORS.gold, fontWeight: "700", fontSize: 14, letterSpacing: 1 },
  divider: { width: 60, height: 2, backgroundColor: COLORS.gold, marginVertical: SPACING.lg, opacity: 0.7 },
  deColores: { color: COLORS.gold, fontSize: 36, fontWeight: "800", textAlign: "center", letterSpacing: 1 },
  tagline: { color: "rgba(255,255,255,0.72)", fontSize: 14, fontStyle: "italic", textAlign: "center", marginTop: SPACING.md, paddingHorizontal: SPACING.lg },
  appName: { color: "rgba(255,255,255,0.55)", fontSize: 12, letterSpacing: 3, textTransform: "uppercase", marginTop: SPACING.xxl },
  skip: { position: "absolute", bottom: 32, right: 20, padding: 12 },
  skipText: { color: "rgba(255,255,255,0.7)", fontSize: 14, fontWeight: "600" },
});
