import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { staleWhileRevalidate, CACHE_KEYS } from "@/src/utils/dailyCache";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

export default function Evangelio() {
  const router = useRouter();
  const [g, setG] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    staleWhileRevalidate<any>(CACHE_KEYS.gospel, "/api/gospel/today", (data) => {
      if (!mounted) return;
      setG(data);
      setLoading(false);
    }).finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.topbar}>
        <TouchableOpacity onPress={() => router.back()} testID="back-btn" style={{ padding: 8 }}>
          <Ionicons name="chevron-back" size={26} color={COLORS.ink} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Evangelio del día</Text>
        <View style={{ width: 42 }} />
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        {g ? (
          <>
            <Text style={styles.label}>{g.date}</Text>
            <Text style={styles.title}>{g.title}</Text>
            <Text style={styles.ref}>{g.reference}</Text>
            <View style={styles.divider} />
            <Text style={styles.body}>{g.text}</Text>
            {g.reflection ? (
              <View style={styles.refBox}>
                <Text style={styles.refTitle}>Reflexión</Text>
                <Text style={styles.refText}>{g.reflection}</Text>
              </View>
            ) : null}
          </>
        ) : loading ? (
          <View style={{ alignItems: "center", paddingTop: 40 }}>
            <ActivityIndicator color={COLORS.primary} size="large" />
            <Text style={[styles.body, { marginTop: 16, textAlign: "center" }]}>Cargando lecturas...</Text>
          </View>
        ) : (
          <Text style={styles.body}>No se pudo cargar el evangelio. Revisa tu conexión.</Text>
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
  ref: { color: COLORS.primary, fontWeight: "700", marginTop: 4 },
  divider: { height: 2, width: 48, backgroundColor: COLORS.gold, marginVertical: SPACING.md },
  body: { color: COLORS.ink, fontSize: 17, lineHeight: 28 },
  refBox: { backgroundColor: "#FDF5EA", padding: SPACING.md, borderRadius: RADIUS.md, marginTop: SPACING.lg },
  refTitle: { color: COLORS.primary, fontWeight: "700", marginBottom: 4 },
  refText: { color: COLORS.inkSoft, fontStyle: "italic", lineHeight: 22 },
});
