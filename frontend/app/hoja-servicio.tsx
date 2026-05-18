import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Share, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { storage } from "@/src/utils/storage";
import { getCursillo, getUserName } from "@/src/utils/auth";
import { notify } from "@/src/utils/confirm";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

type Entry = any;

function getWeek(): string[] {
  const days: string[] = [];
  const today = new Date();
  const d = today.getDay();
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

const ITEM_LABELS: Record<string, Record<string, string>> = {
  piedad: { ofrecimiento: "Ofrecimiento", meditacion: "Meditación", misa: "Misa", santisimo: "Visita al Santísimo", otro: "Otro" },
  estudio: { evangelio: "Lectura del Evangelio", guia: "Guía del Peregrino", otro: "Otro" },
  accion: { contacto: "Contacto personal", testimonio: "Testimonio", reunion: "Reunión de Grupo", otro: "Otro" },
};

export default function HojaServicio() {
  const router = useRouter();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [user, setUser] = useState("");
  const [cursillo, setCursillo] = useState("");
  const week = getWeek();

  useEffect(() => {
    (async () => {
      const all = (await storage.getItem<Entry[]>("tripie_entries", [])) ?? [];
      setEntries(all);
      setUser(await getUserName());
      setCursillo(await getCursillo());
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
    return { date: d, piedad: score(e, "piedad"), estudio: score(e, "estudio"), accion: score(e, "accion"), hasEntry: !!e };
  });

  const avg = (sec: "piedad" | "estudio" | "accion") => {
    const total = weekData.reduce((sum, d) => sum + d[sec], 0);
    return Math.round((total / 7) * 100);
  };

  const streak = (() => {
    let count = 0;
    for (let i = entries.length - 1; i >= 0; i--) {
      const e = entries[i];
      if (score(e, "piedad") + score(e, "estudio") + score(e, "accion") > 0) count++;
      else break;
    }
    return count;
  })();

  const exportSummary = async () => {
    const lines: string[] = [];
    lines.push("✝ HOJA DE SERVICIO — Reunión de Grupo");
    lines.push("");
    lines.push(`Hermano: ${user || "—"}`);
    if (cursillo) lines.push(`Cursillo #${cursillo} (¡El mejor! 🌈)`);
    lines.push(`Semana del ${week[0]} al ${week[6]}`);
    lines.push("");
    lines.push("━━━ RESUMEN SEMANAL ━━━");
    lines.push(`🏠 Piedad:  ${avg("piedad")}%`);
    lines.push(`🙏 Estudio: ${avg("estudio")}%`);
    lines.push(`⛪ Acción:  ${avg("accion")}%`);
    lines.push(`🔥 Racha: ${streak} día(s) consecutivos`);
    lines.push("");
    lines.push("━━━ DETALLE POR DÍA ━━━");
    const weekEntries = entries.filter((e) => week.includes(e.date));
    if (weekEntries.length === 0) {
      lines.push("Sin registros esta semana.");
    } else {
      for (const e of weekEntries) {
        lines.push("");
        lines.push(`📅 ${e.date}`);
        for (const sec of ["piedad", "estudio", "accion"] as const) {
          const done = Object.entries(e[sec] || {})
            .filter(([k, v]) => k !== "reflexion" && v === true)
            .map(([k]) => ITEM_LABELS[sec][k] || k);
          const icon = sec === "piedad" ? "🏠" : sec === "estudio" ? "🙏" : "⛪";
          lines.push(`  ${icon} ${sec.charAt(0).toUpperCase() + sec.slice(1)}: ${done.length > 0 ? done.join(", ") : "—"}`);
          const refl = (e[sec] || {}).reflexion;
          if (refl && refl.trim()) lines.push(`     "${refl.trim()}"`);
        }
      }
    }
    lines.push("");
    lines.push("De Colores 🌈");
    lines.push("— Diario del Peregrino app");

    const message = lines.join("\n");
    try {
      if (Platform.OS === "web") {
        // Try Web Share API first
        const navAny = typeof navigator !== "undefined" ? (navigator as any) : null;
        if (navAny && typeof navAny.share === "function") {
          try {
            await navAny.share({ title: "Hoja de Servicio", text: message });
            return;
          } catch {
            // fall through to copy
          }
        }
        // Fallback: copy to clipboard + download as .txt
        if (navAny && navAny.clipboard && navAny.clipboard.writeText) {
          await navAny.clipboard.writeText(message);
        }
        if (typeof document !== "undefined") {
          const blob = new Blob([message], { type: "text/plain;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `hoja-servicio-${week[0]}.txt`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }
        notify("✓ Resumen copiado y descargado", "Se copió al portapapeles y se descargó como archivo .txt. Pégalo en WhatsApp o donde lo necesites.");
        return;
      }
      await Share.share({ message, title: "Hoja de Servicio" });
    } catch (e) {
      notify("Error", "No se pudo compartir el resumen.");
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.topbar}>
        <TouchableOpacity onPress={() => router.back()} testID="back-btn" style={{ padding: 8 }}>
          <Ionicons name="chevron-back" size={26} color={COLORS.ink} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Hoja de Servicio</Text>
        <TouchableOpacity onPress={exportSummary} testID="export-btn" style={{ padding: 8 }}>
          <Ionicons name="share-social" size={22} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.subtitle}>Balance de la semana del cuarto día</Text>
        {cursillo ? <Text style={styles.cursillo}>Cursillo #{cursillo} — ¡El mejor! 🌈</Text> : null}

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
            {weekData.map((d, i) => (
              <View key={i} style={styles.chartCol}>
                <View style={styles.chartBars}>
                  <View style={[styles.bar, { height: 80 * d.piedad, backgroundColor: COLORS.primary }]} />
                  <View style={[styles.bar, { height: 80 * d.estudio, backgroundColor: COLORS.gold }]} />
                  <View style={[styles.bar, { height: 80 * d.accion, backgroundColor: COLORS.accent }]} />
                </View>
                <Text style={styles.chartLabel}>{labels[i]}</Text>
              </View>
            ))}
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

        <TouchableOpacity onPress={exportSummary} style={styles.exportBig} testID="export-big-btn">
          <Ionicons name="share-social" size={20} color={COLORS.card} />
          <Text style={styles.exportText}>Exportar para Reunión de Grupo</Text>
        </TouchableOpacity>
        <Text style={styles.exportHint}>Comparte tu resumen por WhatsApp, correo o cualquier app.</Text>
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
  subtitle: { color: COLORS.muted, fontSize: 13, marginBottom: 2 },
  cursillo: { color: COLORS.gold, fontSize: 13, fontWeight: "700", marginBottom: SPACING.md },
  streakCard: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: COLORS.card, padding: SPACING.lg, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border, marginTop: SPACING.sm },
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
  exportBig: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, backgroundColor: COLORS.primary, padding: SPACING.md, borderRadius: RADIUS.md, marginTop: SPACING.xl },
  exportText: { color: COLORS.card, fontWeight: "700", fontSize: 15 },
  exportHint: { color: COLORS.muted, fontSize: 12, textAlign: "center", marginTop: 8, fontStyle: "italic" },
});
