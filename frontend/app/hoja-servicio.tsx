import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { storage } from "@/src/utils/storage";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

type Entry = any;

function getWeek(): string[] {
  const days: string[] = [];
  const today = new Date();
  const d = today.getDay(); // 0 Sun
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((d + 6) % 7));
  for (let i = 0; i < 7; i++) {
    const x = new Date(monday);
    x.setDate(monday.getDate() + i);
    days.push(x.toISOString().slice(0, 10));
  }
  return days;
}

const labels = ["L", "M", "X", "J", "V", "S", "D"];

export default function HojaServicio() {
  const router = useRouter();
  const [entries, setEntries] = useState<Entry[]>([]);
  const week = getWeek();

  useEffect(() => {
    (async () => {
      const all = (await storage.getItem<Entry[]>("tripie_entries", [])) ?? [];
      setEntries(all);
    })();
  }, []);

  const score = (e: Entry | undefined, sec: string) => {
    if (!e) return 0;
    const items = Object.entries(e[sec] || {}).filter(([k]) => k !== "reflexion");
    const total = items.length;
    const done = items.filter(([_, v]) => v === true).length;
    return total === 0 ? 0 : done / total;
  };

  const weekData = week.map((d) => {
    const e = entries.find((x) => x.date === d);
    return {
      date: d,
      piedad: score(e, "piedad"),
      estudio: score(e, "estudio"),
      accion: score(e, "accion"),
      hasEntry: !!e,
    };
  });

  const avg = (sec: "piedad" | "estudio" | "accion") => {
    const total = weekData.reduce((sum, d) => sum + d[sec], 0);
    return Math.round((total / 7) * 100);
  };

  const streak = (() => {
    // consecutive days with at least one task done in any section
    let count = 0;
    for (let i = entries.length - 1; i >= 0; i--) {
      const e = entries[i];
      if (score(e, "piedad") + score(e, "estudio") + score(e, "accion") > 0) count++;
      else break;
    }
    return count;
  })();

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.topbar}>
        <TouchableOpacity onPress={() => router.back()} testID="back-btn" style={{ padding: 8 }}>
          <Ionicons name="chevron-back" size={26} color={COLORS.ink} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Hoja de Servicio</Text>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.subtitle}>Balance de la semana</Text>

        <View style={styles.streakCard}>
          <View>
            <Text style={styles.streakLabel}>Racha actual</Text>
            <Text style={styles.streakNum}>{streak} días</Text>
          </View>
          <Ionicons name="flame" size={48} color={COLORS.gold} />
        </View>

        <Text style={styles.h2}>Gráfica del Tripié</Text>
        <View style={styles.chartCard}>
          <View style={styles.chartRow}>
            {weekData.map((d, i) => {
              const max = Math.max(d.piedad, d.estudio, d.accion);
              return (
                <View key={i} style={styles.chartCol}>
                  <View style={styles.chartBars}>
                    <View style={[styles.bar, { height: 80 * d.piedad, backgroundColor: COLORS.primary }]} />
                    <View style={[styles.bar, { height: 80 * d.estudio, backgroundColor: COLORS.gold }]} />
                    <View style={[styles.bar, { height: 80 * d.accion, backgroundColor: COLORS.accent }]} />
                  </View>
                  <Text style={styles.chartLabel}>{labels[i]}</Text>
                </View>
              );
            })}
          </View>
          <View style={styles.legend}>
            <Legend color={COLORS.primary} label="Piedad" />
            <Legend color={COLORS.gold} label="Estudio" />
            <Legend color={COLORS.accent} label="Acción" />
          </View>
        </View>

        <Text style={styles.h2}>Resumen semanal</Text>
        <View style={styles.summary}>
          <SummaryCard emoji="🏠" label="Piedad" pct={avg("piedad")} color={COLORS.primary} />
          <SummaryCard emoji="🙏" label="Estudio" pct={avg("estudio")} color={COLORS.gold} />
          <SummaryCard emoji="⛪" label="Acción" pct={avg("accion")} color={COLORS.accent} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Legend({ color, label }: any) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
      <Text style={{ color: COLORS.inkSoft, fontSize: 12 }}>{label}</Text>
    </View>
  );
}

function SummaryCard({ emoji, label, pct, color }: any) {
  return (
    <View style={[styles.sumCard, { borderLeftColor: color }]}>
      <Text style={{ fontSize: 24 }}>{emoji}</Text>
      <Text style={styles.sumLabel}>{label}</Text>
      <Text style={[styles.sumPct, { color }]}>{pct}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  topbar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 8 },
  topTitle: { color: COLORS.ink, fontSize: 17, fontWeight: "700" },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  subtitle: { color: COLORS.muted, fontSize: 13, marginBottom: SPACING.md },
  streakCard: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: COLORS.card, padding: SPACING.lg, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border },
  streakLabel: { color: COLORS.muted, fontSize: 12, fontWeight: "700", letterSpacing: 1 },
  streakNum: { color: COLORS.primary, fontSize: 32, fontWeight: "800" },
  h2: { color: COLORS.ink, fontSize: 16, fontWeight: "700", marginTop: SPACING.xl, marginBottom: SPACING.sm },
  chartCard: { backgroundColor: COLORS.card, padding: SPACING.md, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border },
  chartRow: { flexDirection: "row", justifyContent: "space-around", alignItems: "flex-end", height: 110 },
  chartCol: { alignItems: "center", flex: 1 },
  chartBars: { flexDirection: "row", alignItems: "flex-end", height: 80, gap: 2 },
  bar: { width: 6, borderTopLeftRadius: 3, borderTopRightRadius: 3, minHeight: 2 },
  chartLabel: { color: COLORS.muted, fontSize: 11, fontWeight: "700", marginTop: 6 },
  legend: { flexDirection: "row", gap: 16, justifyContent: "center", marginTop: SPACING.sm },
  summary: { flexDirection: "row", gap: SPACING.sm },
  sumCard: { flex: 1, backgroundColor: COLORS.card, padding: SPACING.md, borderRadius: RADIUS.md, alignItems: "center", borderLeftWidth: 3 },
  sumLabel: { color: COLORS.ink, fontWeight: "600", marginTop: 4, fontSize: 13 },
  sumPct: { fontSize: 22, fontWeight: "800", marginTop: 4 },
});
