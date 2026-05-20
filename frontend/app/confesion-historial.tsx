import { useState, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { hasAccount, isUnlocked, lock } from "@/src/utils/auth";
import { getAllDrafts, deleteDraft, clearAllDrafts, type ConfesionDraft } from "@/src/utils/confesionHistory";
import { confirm, notify } from "@/src/utils/confirm";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

export default function ConfesionHistorial() {
  const router = useRouter();
  const [state, setState] = useState<"loading" | "ok">("loading");
  const [items, setItems] = useState<ConfesionDraft[]>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const load = useCallback(async () => {
    const unlocked = await isUnlocked();
    if (!unlocked) {
      const exists = await hasAccount();
      router.replace(`/tripie-auth?mode=${exists ? "login" : "register"}&redirect=confesion-historial` as any);
      return;
    }
    const list = await getAllDrafts();
    setItems(list);
    setState("ok");
  }, [router]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const lockSession = async () => {
    await lock();
    router.replace("/(tabs)/devociones");
  };

  const toggleExpand = (id: string) => {
    setExpanded((e) => ({ ...e, [id]: !e[id] }));
  };

  const onDelete = (id: string) => {
    confirm("¿Borrar este resumen?", "Esta acción no se puede deshacer.", async () => {
      await deleteDraft(id);
      const list = await getAllDrafts();
      setItems(list);
      notify("✓ Eliminado", "El resumen de confesión fue borrado.");
    });
  };

  const onDeleteAll = () => {
    confirm("¿Borrar todo?", "Se eliminarán TODOS tus resúmenes archivados.", async () => {
      await clearAllDrafts();
      setItems([]);
      notify("✓ Archivo vaciado", "Todos los resúmenes fueron borrados.");
    });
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
        <Text style={styles.topTitle}>Archivo Confesión 🔒</Text>
        <TouchableOpacity onPress={lockSession} testID="lock-btn" style={{ padding: 8 }}>
          <Ionicons name="lock-closed" size={22} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.label}>RESUMEN DE EXÁMENES</Text>
        <Text style={styles.title}>Mis preparaciones</Text>
        <Text style={styles.subtitle}>
          Revisa con detalle los puntos que marcaste para llevarlos al sacerdote con humildad.
        </Text>

        {items.length > 0 && (
          <View style={styles.actionsRow}>
            <TouchableOpacity onPress={onDeleteAll} testID="delete-all-btn" style={[styles.actionBtn, { backgroundColor: "#B45309" }]}>
              <Ionicons name="trash" size={18} color="#FFF" />
              <Text style={styles.actionText}>Borrar todo</Text>
            </TouchableOpacity>
          </View>
        )}

        {items.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="shield-checkmark-outline" size={48} color={COLORS.muted} />
            <Text style={styles.emptyTitle}>Aún no hay resúmenes</Text>
            <Text style={styles.emptyText}>
              Ve a Confesión, selecciona tus puntos y toca "Guardar resumen". Quedará aquí archivado para revisarlo antes de confesarte.
            </Text>
            <TouchableOpacity onPress={() => router.push("/confesion")} testID="go-confesion-btn" style={styles.emptyBtn}>
              <Ionicons name="add" size={18} color={COLORS.card} />
              <Text style={styles.emptyBtnText}>Nuevo examen</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={{ gap: SPACING.sm }}>
            {items.map((d) => {
              const open = !!expanded[d.id];
              const grouped: Record<string, typeof d.items> = {};
              for (const it of d.items) {
                if (!grouped[it.section]) grouped[it.section] = [];
                grouped[it.section].push(it);
              }
              return (
                <View key={d.id} style={styles.card} testID={`draft-${d.id}`}>
                  <TouchableOpacity onPress={() => toggleExpand(d.id)} style={styles.cardHead} activeOpacity={0.7}>
                    <View style={styles.dateBadge}>
                      <Text style={styles.dateNum}>{d.date.slice(8, 10)}</Text>
                      <Text style={styles.dateMo}>{monthShort(d.date)}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardTitle}>{formatDate(d.date)}</Text>
                      <Text style={styles.cardPreview}>
                        {d.items.length} punto{d.items.length === 1 ? "" : "s"} marcado{d.items.length === 1 ? "" : "s"}
                      </Text>
                    </View>
                    <Ionicons name={open ? "chevron-up" : "chevron-down"} size={20} color={COLORS.muted} />
                  </TouchableOpacity>
                  {open && (
                    <View style={styles.cardBody}>
                      {Object.entries(grouped).map(([section, list]) => (
                        <View key={section} style={{ marginTop: SPACING.sm }}>
                          <Text style={styles.sectionTitle}>{section}</Text>
                          {list.map((it) => (
                            <View key={it.id} style={styles.itemRow}>
                              <Ionicons name="ellipse" size={6} color={COLORS.primary} style={{ marginTop: 8 }} />
                              <View style={{ flex: 1 }}>
                                <Text style={styles.itemText}>{it.text}</Text>
                                {it.hint ? <Text style={styles.itemHint}>{it.hint}</Text> : null}
                              </View>
                            </View>
                          ))}
                        </View>
                      ))}
                      <TouchableOpacity onPress={() => onDelete(d.id)} testID={`del-${d.id}`} style={[styles.smallBtn, { borderColor: "#B45309", marginTop: SPACING.md }]}>
                        <Ionicons name="trash" size={16} color="#B45309" />
                        <Text style={[styles.smallBtnText, { color: "#B45309" }]}>Borrar este resumen</Text>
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
  cardPreview: { color: COLORS.inkSoft, fontSize: 13, marginTop: 2 },
  cardBody: { paddingHorizontal: SPACING.md, paddingBottom: SPACING.md },
  sectionTitle: { color: COLORS.primary, fontSize: 12, fontWeight: "800", letterSpacing: 1, textTransform: "uppercase", marginBottom: 6, marginTop: 4 },
  itemRow: { flexDirection: "row", gap: 8, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  itemText: { color: COLORS.ink, fontSize: 13, lineHeight: 19 },
  itemHint: { color: COLORS.muted, fontSize: 11, fontStyle: "italic", marginTop: 2 },
  smallBtn: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingVertical: 8, paddingHorizontal: 12, borderRadius: RADIUS.sm, borderWidth: 1 },
  smallBtnText: { fontSize: 12, fontWeight: "700" },
  emptyBox: { alignItems: "center", padding: SPACING.xl, gap: SPACING.sm },
  emptyTitle: { color: COLORS.ink, fontWeight: "700", fontSize: 16, marginTop: 8 },
  emptyText: { color: COLORS.muted, fontSize: 13, textAlign: "center", lineHeight: 19 },
  emptyBtn: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: COLORS.primary, paddingVertical: 10, paddingHorizontal: 18, borderRadius: RADIUS.md, marginTop: SPACING.md },
  emptyBtnText: { color: COLORS.card, fontWeight: "700" },
});
