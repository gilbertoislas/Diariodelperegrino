import { useState, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Linking, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { hasAccount, isUnlocked, lock } from "@/src/utils/auth";
import { getAllExamenes, deleteExamen, clearAllExamenes, formatExamenForShare, type ExamenEntry } from "@/src/utils/examenHistory";
import { confirm, notify } from "@/src/utils/confirm";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

export default function ExamenHistorial() {
  const router = useRouter();
  const [state, setState] = useState<"loading" | "ok">("loading");
  const [items, setItems] = useState<ExamenEntry[]>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const load = useCallback(async () => {
    const unlocked = await isUnlocked();
    if (!unlocked) {
      const exists = await hasAccount();
      router.replace(`/tripie-auth?mode=${exists ? "login" : "register"}&redirect=examen-historial` as any);
      return;
    }
    const list = await getAllExamenes();
    setItems(list);
    setState("ok");
  }, [router]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const lockSession = async () => {
    await lock();
    router.replace("/(tabs)");
  };

  const toggleExpand = (date: string) => {
    setExpanded((e) => ({ ...e, [date]: !e[date] }));
  };

  const onDelete = (date: string) => {
    confirm(
      "¿Borrar examen?",
      `Esto eliminará permanentemente tu examen del ${formatDate(date)}.`,
      async () => {
        await deleteExamen(date);
        const list = await getAllExamenes();
        setItems(list);
        notify("✓ Eliminado", "El examen fue borrado.");
      },
    );
  };

  const onDeleteAll = () => {
    confirm(
      "¿Borrar todo?",
      "Esto eliminará TODOS tus exámenes guardados. Esta acción no se puede deshacer.",
      async () => {
        await clearAllExamenes();
        setItems([]);
        notify("✓ Historial vaciado", "Todos los exámenes fueron borrados.");
      },
    );
  };

  const shareWhatsapp = async () => {
    if (items.length === 0) {
      notify("Sin exámenes", "No tienes exámenes para compartir aún.");
      return;
    }
    const text = formatExamenForShare(items);
    const encoded = encodeURIComponent(text);

    // En móvil intenta la app nativa de WhatsApp; si no, abre el wa.me web.
    if (Platform.OS === "web") {
      window.open(`https://wa.me/?text=${encoded}`, "_blank");
      return;
    }

    const appUrl = `whatsapp://send?text=${encoded}`;
    const webUrl = `https://wa.me/?text=${encoded}`;

    try {
      const supported = await Linking.canOpenURL(appUrl);
      if (supported) {
        await Linking.openURL(appUrl);
      } else {
        await Linking.openURL(webUrl);
      }
    } catch (e) {
      console.log("share err", e);
      notify("No se pudo abrir WhatsApp", "Asegúrate de tener WhatsApp instalado.");
    }
  };

  if (state !== "ok") {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.topbar}>
        <TouchableOpacity onPress={() => router.back()} testID="back-btn" style={{ padding: 8 }}>
          <Ionicons name="chevron-back" size={26} color={COLORS.ink} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Historial 🔒</Text>
        <TouchableOpacity onPress={lockSession} testID="lock-btn" style={{ padding: 8 }}>
          <Ionicons name="lock-closed" size={22} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.label}>ÚLTIMOS 30 DÍAS</Text>
        <Text style={styles.title}>Mis Exámenes</Text>
        <Text style={styles.subtitle}>Los registros se conservan 30 días y luego se borran automáticamente.</Text>

        <View style={styles.actionsRow}>
          <TouchableOpacity onPress={shareWhatsapp} testID="share-whatsapp-btn" style={[styles.actionBtn, { backgroundColor: "#25D366" }]}>
            <Ionicons name="logo-whatsapp" size={18} color="#FFF" />
            <Text style={styles.actionText}>Compartir todo</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onDeleteAll} testID="delete-all-btn" style={[styles.actionBtn, { backgroundColor: "#B45309" }]}>
            <Ionicons name="trash" size={18} color="#FFF" />
            <Text style={styles.actionText}>Borrar todo</Text>
          </TouchableOpacity>
        </View>

        {items.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="moon-outline" size={48} color={COLORS.muted} />
            <Text style={styles.emptyTitle}>Aún no hay exámenes</Text>
            <Text style={styles.emptyText}>Ve a Examen de Conciencia, escribe tu reflexión y guárdala. Aparecerá aquí.</Text>
            <TouchableOpacity onPress={() => router.push("/examen")} testID="go-examen-btn" style={styles.emptyBtn}>
              <Ionicons name="add" size={18} color={COLORS.card} />
              <Text style={styles.emptyBtnText}>Nuevo Examen</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={{ gap: SPACING.sm }}>
            {items.map((e) => {
              const open = !!expanded[e.date];
              return (
                <View key={e.date} style={styles.card} testID={`examen-${e.date}`}>
                  <TouchableOpacity onPress={() => toggleExpand(e.date)} style={styles.cardHead} activeOpacity={0.7}>
                    <View style={styles.dateBadge}>
                      <Text style={styles.dateNum}>{e.date.slice(8, 10)}</Text>
                      <Text style={styles.dateMo}>{monthShort(e.date)}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardTitle}>{formatDate(e.date)}</Text>
                      <Text style={styles.cardPreview} numberOfLines={open ? 0 : 2}>{e.text}</Text>
                    </View>
                    <Ionicons name={open ? "chevron-up" : "chevron-down"} size={20} color={COLORS.muted} />
                  </TouchableOpacity>
                  {open && (
                    <View style={styles.cardActions}>
                      <TouchableOpacity
                        onPress={async () => {
                          const encoded = encodeURIComponent(formatExamenForShare([e]));
                          const url = Platform.OS === "web" ? `https://wa.me/?text=${encoded}` : `whatsapp://send?text=${encoded}`;
                          if (Platform.OS === "web") window.open(url, "_blank");
                          else { try { await Linking.openURL(url); } catch { await Linking.openURL(`https://wa.me/?text=${encoded}`); } }
                        }}
                        testID={`share-${e.date}`}
                        style={[styles.smallBtn, { borderColor: "#25D366" }]}
                      >
                        <Ionicons name="logo-whatsapp" size={16} color="#25D366" />
                        <Text style={[styles.smallBtnText, { color: "#25D366" }]}>Compartir</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => onDelete(e.date)} testID={`delete-${e.date}`} style={[styles.smallBtn, { borderColor: "#B45309" }]}>
                        <Ionicons name="trash" size={16} color="#B45309" />
                        <Text style={[styles.smallBtnText, { color: "#B45309" }]}>Borrar</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function formatDate(d: string): string {
  try {
    const txt = new Date(d + "T00:00:00").toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    return txt.charAt(0).toUpperCase() + txt.slice(1);
  } catch { return d; }
}
function monthShort(d: string): string {
  try {
    return new Date(d + "T00:00:00").toLocaleDateString("es-MX", { month: "short" }).toUpperCase();
  } catch { return ""; }
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  topbar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 8 },
  topTitle: { color: COLORS.ink, fontSize: 17, fontWeight: "700" },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  label: { color: COLORS.gold, fontSize: 11, fontWeight: "700", letterSpacing: 1.4 },
  title: { color: COLORS.ink, fontSize: 26, fontWeight: "700", marginTop: 6 },
  subtitle: { color: COLORS.inkSoft, fontSize: 13, fontStyle: "italic", marginTop: 6, marginBottom: SPACING.lg },
  actionsRow: { flexDirection: "row", gap: SPACING.sm, marginBottom: SPACING.lg },
  actionBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 10, borderRadius: RADIUS.md },
  actionText: { color: "#FFF", fontWeight: "700", fontSize: 13 },
  card: { backgroundColor: COLORS.card, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border },
  cardHead: { flexDirection: "row", alignItems: "center", gap: SPACING.sm, padding: SPACING.md },
  dateBadge: { width: 52, height: 52, borderRadius: RADIUS.sm, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center" },
  dateNum: { color: COLORS.card, fontWeight: "800", fontSize: 22 },
  dateMo: { color: "#F8E6B8", fontWeight: "700", fontSize: 10, letterSpacing: 1 },
  cardTitle: { color: COLORS.ink, fontWeight: "700", fontSize: 14 },
  cardPreview: { color: COLORS.inkSoft, fontSize: 13, marginTop: 2, lineHeight: 18 },
  cardActions: { flexDirection: "row", gap: SPACING.sm, padding: SPACING.md, paddingTop: 0 },
  smallBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 8, paddingHorizontal: 12, borderRadius: RADIUS.sm, borderWidth: 1 },
  smallBtnText: { fontSize: 12, fontWeight: "700" },
  emptyBox: { alignItems: "center", padding: SPACING.xl, gap: SPACING.sm },
  emptyTitle: { color: COLORS.ink, fontWeight: "700", fontSize: 16, marginTop: 8 },
  emptyText: { color: COLORS.muted, fontSize: 13, textAlign: "center", lineHeight: 19 },
  emptyBtn: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: COLORS.primary, paddingVertical: 10, paddingHorizontal: 18, borderRadius: RADIUS.md, marginTop: SPACING.md },
  emptyBtnText: { color: COLORS.card, fontWeight: "700" },
});
