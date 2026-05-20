import { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Modal, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { storage } from "@/src/utils/storage";
import { isUnlocked, hasAccount } from "@/src/utils/auth";
import { staleWhileRevalidate, prefetchDailyContent, CACHE_KEYS } from "@/src/utils/dailyCache";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

// All available quick-access items
const ALL_QUICK: Record<string, { icon: any; label: string; route: string }> = {
  rosario: { icon: "flower", label: "Rosario", route: "/rosario" },
  viacrucis: { icon: "git-branch", label: "Vía Crucis", route: "/viacrucis" },
  examen: { icon: "moon", label: "Examen", route: "/examen" },
  misa: { icon: "book", label: "Misa", route: "/misa" },
  sabatina: { icon: "star", label: "Sabatina", route: "/prayer/sabatina" },
  santisimo: { icon: "flame", label: "Santísimo", route: "/prayer/santisimo" },
  horaapostolica: { icon: "compass", label: "Hora Apost.", route: "/prayer/horaapostolica" },
  decolores: { icon: "musical-notes", label: "De Colores 🎵", route: "/de-colores" },
  confesion: { icon: "shield-checkmark", label: "Confesión", route: "/confesion" },
  tripie: { icon: "shield-checkmark", label: "Tripié", route: "/(tabs)/tripie" },
  hoja: { icon: "bar-chart", label: "Hoja Serv.", route: "/hoja-servicio" },
};

const DEFAULT_QUICK = ["rosario", "viacrucis", "examen", "misa"];

export default function Home() {
  const router = useRouter();
  const [moment, setMoment] = useState<string>("mañana");
  const [prayerId, setPrayerId] = useState<string>("ofrecimiento_obras");
  const [gospel, setGospel] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [quickIds, setQuickIds] = useState<string[]>(DEFAULT_QUICK);
  const [editing, setEditing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    // Caché primero, luego refresca
    staleWhileRevalidate<any>(CACHE_KEYS.prayer, "/api/prayer-of-the-day", (p) => {
      setMoment(p.moment || "mañana");
      setPrayerId(p.prayer_id || "ofrecimiento_obras");
    });
    staleWhileRevalidate<any>(CACHE_KEYS.gospel, "/api/gospel/today", (g) => setGospel(g))
      .finally(() => setLoading(false));
  }, []);

  const loadQuick = useCallback(async () => {
    const saved = (await storage.getItem<string[]>("quick_access", DEFAULT_QUICK)) ?? DEFAULT_QUICK;
    setQuickIds(saved);
  }, []);

  useEffect(() => {
    load();
    // Prefetch otras lecturas en background
    prefetchDailyContent();
  }, [load]);
  useFocusEffect(useCallback(() => { loadQuick(); }, [loadQuick]));

  const toggle = async (id: string) => {
    const next = quickIds.includes(id) ? quickIds.filter((x) => x !== id) : [...quickIds, id];
    setQuickIds(next);
    await storage.setItem("quick_access", next);
  };

  const goProtected = async (target: "/prayer/meditacion_preparatoria" | "/prayer/meditacion_gracias" | "/cuarto-dia") => {
    const unlocked = await isUnlocked();
    if (unlocked) {
      router.push(target as any);
      return;
    }
    const exists = await hasAccount();
    router.push(`/tripie-auth?mode=${exists ? "login" : "register"}&redirect=cuarto-dia` as any);
  };

  const today = new Date().toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" });

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scroll} refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={COLORS.primary} />}>
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.date}>{today.charAt(0).toUpperCase() + today.slice(1)}</Text>
              <Text style={styles.greeting}>Diario del Peregrino</Text>
              <Text style={styles.subtitle}>Paz y bien, hermano.</Text>
            </View>
            <View style={styles.jesusCircle}>
              <Image source={{ uri: "https://customer-assets.emergentagent.com/job_guia-fe-diaria/artifacts/2a4st5nj_image.png" }} style={styles.jesusImg} resizeMode="cover" />
            </View>
          </View>
        </View>

        <TouchableOpacity testID="prayer-of-day-card" style={styles.heroCard} activeOpacity={0.9} onPress={() => router.push(`/prayer/${prayerId}`)}>
          <View style={styles.heroBadge}>
            <Ionicons name="sunny" size={14} color={COLORS.gold} />
            <Text style={styles.heroBadgeText}>ORACIÓN DE LA {moment.toUpperCase()}</Text>
          </View>
          <Text style={styles.heroTitle}>{moment === "mañana" ? "Ofrecimiento de Obras" : moment === "tarde" ? "Ángelus" : "Oraciones de la Noche"}</Text>
          <Text style={styles.heroSubtitle}>Toca para comenzar tu oración</Text>
          <View style={styles.heroFooter}><Ionicons name="arrow-forward" size={20} color={COLORS.card} /></View>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Meditación</Text>
        <View style={styles.meditationGrid}>
          <TouchableOpacity testID="med-preparatoria" style={[styles.medCard, { backgroundColor: "#3D5A47" }]} activeOpacity={0.85} onPress={() => router.push("/prayer/meditacion_preparatoria")}>
            <Ionicons name="leaf" size={28} color={COLORS.card} />
            <Text style={styles.medTitle}>Oración Preparatoria</Text>
            <Text style={styles.medSub}>Antes de meditar</Text>
          </TouchableOpacity>
          <TouchableOpacity testID="med-gracias" style={[styles.medCard, { backgroundColor: COLORS.goldDark }]} activeOpacity={0.85} onPress={() => router.push("/prayer/meditacion_gracias")}>
            <Ionicons name="sparkles" size={28} color={COLORS.card} />
            <Text style={styles.medTitle}>Acción de Gracias</Text>
            <Text style={styles.medSub}>Al terminar</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity testID="meditacion-diaria-card" style={styles.diariaCard} activeOpacity={0.9} onPress={() => router.push("/meditacion-diaria")}>
          <View style={styles.diariaIcon}>
            <Ionicons name="rose" size={24} color={COLORS.card} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.diariaLabel}>VATICANO · HOY</Text>
            <Text style={styles.diariaTitle}>Meditación diaria</Text>
            <Text style={styles.diariaSub}>Reflexión del Santo Padre</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.card} />
        </TouchableOpacity>

        <TouchableOpacity testID="cuarto-dia-btn" style={styles.cuartoDiaBtn} activeOpacity={0.9} onPress={() => goProtected("/cuarto-dia")}>
          <View style={styles.cuartoDiaIcon}>
            <Ionicons name="shield-checkmark" size={24} color={COLORS.gold} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cuartoDiaTitle}>4to Día</Text>
            <Text style={styles.cuartoDiaSub}>Meditación · Examen · Tripié (privado)</Text>
          </View>
          <Ionicons name="lock-closed" size={20} color={COLORS.gold} />
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Evangelio del día</Text>
        <TouchableOpacity testID="gospel-card" style={styles.gospelCard} activeOpacity={0.85} onPress={() => router.push("/evangelio")}>
          {gospel ? (
            <>
              <View style={styles.gospelHead}>
                <Text style={styles.gospelRef}>{gospel.reference}</Text>
                <Ionicons name="chevron-forward" size={18} color={COLORS.primary} />
              </View>
              <Text style={styles.gospelText} numberOfLines={4}>{gospel.text}</Text>
              <Text style={styles.gospelLink}>Leer completo →</Text>
            </>
          ) : (
            <Text style={styles.gospelText}>Cargando lectura...</Text>
          )}
        </TouchableOpacity>

        <View style={styles.quickHeader}>
          <Text style={styles.sectionTitle}>Acceso rápido</Text>
          <TouchableOpacity testID="edit-quick-btn" onPress={() => setEditing(true)} style={styles.editBtn}>
            <Ionicons name="create" size={14} color={COLORS.primary} />
            <Text style={styles.editText}>Editar</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.quickGrid}>
          {quickIds.length === 0 && (
            <Text style={styles.emptyHint}>Toca "Editar" para agregar accesos rápidos</Text>
          )}
          {quickIds.map((id) => {
            const it = ALL_QUICK[id];
            if (!it) return null;
            return (
              <TouchableOpacity key={id} testID={`quick-${id}`} style={styles.quickCard} onPress={() => router.push(it.route as any)} activeOpacity={0.7}>
                <View style={styles.quickIconWrap}>
                  <Ionicons name={it.icon} size={22} color={COLORS.primary} />
                </View>
                <Text style={styles.quickLabel}>{it.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>

      {editing && (
        <Modal animationType="slide" onRequestClose={() => setEditing(false)} transparent>
          <View style={styles.modalBg}>
            <View style={styles.modalCard}>
              <View style={styles.modalHead}>
                <Text style={styles.modalTitle}>Personalizar Acceso Rápido</Text>
                <TouchableOpacity testID="close-edit" onPress={() => setEditing(false)}>
                  <Ionicons name="close" size={26} color={COLORS.ink} />
                </TouchableOpacity>
              </View>
              <Text style={styles.modalSub}>Activa o desactiva las secciones que quieres ver.</Text>
              <ScrollView style={{ maxHeight: 400 }}>
                {Object.entries(ALL_QUICK).map(([id, it]) => {
                  const on = quickIds.includes(id);
                  return (
                    <TouchableOpacity key={id} testID={`toggle-${id}`} onPress={() => toggle(id)} style={styles.modalRow}>
                      <Ionicons name={it.icon} size={22} color={COLORS.primary} />
                      <Text style={styles.modalRowLabel}>{it.label}</Text>
                      <View style={[styles.toggle, on && styles.toggleOn]}>
                        {on && <Ionicons name="checkmark" size={16} color={COLORS.card} />}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  header: { marginBottom: SPACING.lg },
  headerRow: { flexDirection: "row", alignItems: "center", gap: SPACING.md },
  jesusCircle: { width: 72, height: 72, borderRadius: 36, borderWidth: 2, borderColor: COLORS.gold, padding: 2, alignItems: "center", justifyContent: "center" },
  jesusImg: { width: 64, height: 64, borderRadius: 32 },
  date: { color: COLORS.muted, fontSize: 13, marginBottom: 4, letterSpacing: 0.5 },
  greeting: { color: COLORS.ink, fontSize: 28, fontWeight: "700", letterSpacing: -0.5 },
  subtitle: { color: COLORS.inkSoft, fontSize: 15, marginTop: 4, fontStyle: "italic" },
  heroCard: { backgroundColor: COLORS.primary, borderRadius: RADIUS.xl, padding: SPACING.lg, marginBottom: SPACING.md, shadowColor: COLORS.primaryDark, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.18, shadowRadius: 12, elevation: 4 },
  heroBadge: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: SPACING.sm },
  heroBadgeText: { color: COLORS.gold, fontSize: 11, fontWeight: "700", letterSpacing: 1 },
  heroTitle: { color: COLORS.card, fontSize: 24, fontWeight: "700", marginBottom: 4 },
  heroSubtitle: { color: "rgba(255,255,255,0.75)", fontSize: 14 },
  heroFooter: { marginTop: SPACING.md, alignSelf: "flex-end" },
  sectionTitle: { color: COLORS.ink, fontSize: 13, fontWeight: "700", letterSpacing: 1.2, marginBottom: SPACING.sm, marginTop: SPACING.md, textTransform: "uppercase" },
  meditationGrid: { flexDirection: "row", gap: SPACING.sm, marginBottom: SPACING.sm },
  medCard: { flex: 1, borderRadius: RADIUS.lg, padding: SPACING.md, minHeight: 110 },
  medTitle: { color: COLORS.card, fontSize: 15, fontWeight: "700", marginTop: 8 },
  medSub: { color: "rgba(255,255,255,0.8)", fontSize: 12, marginTop: 2 },
  cuartoDiaBtn: { flexDirection: "row", alignItems: "center", gap: SPACING.md, backgroundColor: COLORS.primaryDark, borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.md, borderWidth: 1, borderColor: COLORS.gold },
  cuartoDiaIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: "rgba(201,169,97,0.18)", alignItems: "center", justifyContent: "center" },
  cuartoDiaTitle: { color: COLORS.gold, fontSize: 17, fontWeight: "700", letterSpacing: 0.5 },
  cuartoDiaSub: { color: "rgba(255,255,255,0.78)", fontSize: 12, marginTop: 2 },
  diariaCard: { flexDirection: "row", alignItems: "center", gap: SPACING.md, backgroundColor: "#3D5A47", borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.md, marginTop: SPACING.sm },
  diariaIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: "rgba(255,255,255,0.18)", alignItems: "center", justifyContent: "center" },
  diariaLabel: { color: COLORS.gold, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  diariaTitle: { color: COLORS.card, fontSize: 16, fontWeight: "700", marginTop: 2 },
  diariaSub: { color: "rgba(255,255,255,0.8)", fontSize: 12, marginTop: 1 },
  gospelCard: { backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding: SPACING.md, borderLeftWidth: 3, borderLeftColor: COLORS.gold, marginBottom: SPACING.md },
  gospelHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  gospelRef: { color: COLORS.primary, fontWeight: "700", fontSize: 13 },
  gospelText: { color: COLORS.inkSoft, fontSize: 14, lineHeight: 21 },
  gospelLink: { color: COLORS.primary, fontWeight: "700", fontSize: 12, marginTop: 8 },
  quickHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  editBtn: { flexDirection: "row", alignItems: "center", gap: 4, padding: 6, marginTop: SPACING.md },
  editText: { color: COLORS.primary, fontSize: 13, fontWeight: "700" },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: SPACING.sm },
  emptyHint: { color: COLORS.muted, fontStyle: "italic", padding: SPACING.md, fontSize: 13 },
  quickCard: { width: "47%", backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding: SPACING.md, alignItems: "center", borderWidth: 1, borderColor: COLORS.border },
  quickIconWrap: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#FDF5EA", alignItems: "center", justifyContent: "center", marginBottom: 8 },
  quickLabel: { color: COLORS.ink, fontSize: 14, fontWeight: "600" },
  modalBg: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalCard: { backgroundColor: COLORS.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: SPACING.lg, maxHeight: "75%" },
  modalHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  modalTitle: { color: COLORS.ink, fontSize: 18, fontWeight: "700" },
  modalSub: { color: COLORS.muted, fontSize: 13, marginBottom: SPACING.md, marginTop: 4 },
  modalRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: SPACING.md, backgroundColor: COLORS.card, borderRadius: RADIUS.md, marginBottom: 6 },
  modalRowLabel: { flex: 1, color: COLORS.ink, fontSize: 15, fontWeight: "500" },
  toggle: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: COLORS.border, alignItems: "center", justifyContent: "center" },
  toggleOn: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
});
