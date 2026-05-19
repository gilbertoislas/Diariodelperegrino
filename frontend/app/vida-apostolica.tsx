import { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Pressable, LayoutAnimation, Platform, UIManager } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { RETOS, HORA_APOSTOLICA, getRetoOfDay } from "@/src/data/vida_apostolica";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function VidaApostolica() {
  const router = useRouter();
  const reto = getRetoOfDay();
  const [showHora, setShowHora] = useState(false);
  const [openReto, setOpenReto] = useState<string | null>(null);
  const [done, setDone] = useState<Record<string, boolean>>({});

  const toggleReto = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpenReto((cur) => (cur === id ? null : id));
  };

  const markDone = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setDone((d) => ({ ...d, [id]: !d[id] }));
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.topbar}>
        <TouchableOpacity onPress={() => router.back()} testID="back-btn" style={{ padding: 8 }}>
          <Ionicons name="chevron-back" size={26} color={COLORS.ink} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Vida Apostólica</Text>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.label}>CRISTO CUENTA CONTIGO</Text>
        <Text style={styles.title}>Vivir el Cuarto Día</Text>
        <Text style={styles.subtitle}>“Sean fermento en el ambiente al que pertenecen. Sean luz, sean sal.” — Eduardo Bonnín</Text>

        {/* Reto del día */}
        <View style={[styles.heroCard, { backgroundColor: COLORS.primary }]}>
          <Text style={styles.heroLabel}>🌟 RETO DE HOY</Text>
          <Text style={styles.heroEmoji}>{reto.emoji}</Text>
          <Text style={styles.heroTitle}>{reto.title}</Text>
          <Text style={styles.heroDesc}>{reto.desc}</Text>
          {reto.scripture ? <Text style={styles.heroScripture}>{reto.scripture}</Text> : null}
          <TouchableOpacity
            testID="reto-today-btn"
            onPress={() => markDone(reto.id)}
            style={[styles.heroBtn, done[reto.id] && styles.heroBtnDone]}
          >
            <Ionicons name={done[reto.id] ? "checkmark-circle" : "play-circle"} size={18} color={done[reto.id] ? "#3D5A47" : COLORS.primary} />
            <Text style={[styles.heroBtnText, done[reto.id] && { color: "#3D5A47" }]}>
              {done[reto.id] ? "¡Cumplido hoy!" : "Acepto el reto"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Hora Apostólica */}
        <TouchableOpacity testID="hora-toggle" style={styles.horaCard} onPress={() => { LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut); setShowHora((s) => !s); }}>
          <View style={styles.horaIcon}>
            <Ionicons name="time" size={26} color={COLORS.gold} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.horaLabel}>HORA APOSTÓLICA</Text>
            <Text style={styles.horaTitle}>6 pasos de oración personal</Text>
            <Text style={styles.horaSub}>Espíritu Santo · Evangelio · Meditación · Examen · Compromiso · Gracias</Text>
          </View>
          <Ionicons name={showHora ? "chevron-up" : "chevron-down"} size={22} color={COLORS.card} />
        </TouchableOpacity>

        {showHora && (
          <View style={styles.horaBox}>
            {HORA_APOSTOLICA.map((p) => (
              <View key={p.num} style={styles.horaStep}>
                <View style={styles.stepNum}><Text style={styles.stepNumText}>{p.num}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.stepTitle}>{p.title}</Text>
                  <Text style={styles.stepBody}>{p.body}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <Text style={styles.h2}>Retos espirituales</Text>
        <Text style={styles.h2Sub}>Pequeñas semillas para tu ambiente</Text>

        <View style={styles.retosList}>
          {RETOS.map((r) => {
            const open = openReto === r.id;
            const isDone = !!done[r.id];
            return (
              <Pressable
                key={r.id}
                testID={`reto-${r.id}`}
                onPress={() => toggleReto(r.id)}
                style={[styles.retoCard, isDone && styles.retoCardDone]}
              >
                <View style={styles.retoHead}>
                  <Text style={styles.retoEmoji}>{r.emoji}</Text>
                  <Text style={[styles.retoTitle, isDone && styles.retoTitleDone]} numberOfLines={open ? 0 : 1}>{r.title}</Text>
                  <Ionicons name={open ? "chevron-up" : "chevron-down"} size={18} color={COLORS.muted} />
                </View>
                {open && (
                  <View style={styles.retoBody}>
                    <Text style={styles.retoDesc}>{r.desc}</Text>
                    {r.scripture ? <Text style={styles.retoScripture}>{r.scripture}</Text> : null}
                    <TouchableOpacity onPress={() => markDone(r.id)} testID={`done-${r.id}`} style={[styles.doneBtn, isDone && styles.doneBtnOn]}>
                      <Ionicons name={isDone ? "checkmark-circle" : "ellipse-outline"} size={18} color={isDone ? COLORS.card : COLORS.primary} />
                      <Text style={[styles.doneText, isDone && { color: COLORS.card }]}>
                        {isDone ? "Cumplido" : "Marcar como cumplido"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>

        <View style={styles.quoteBox}>
          <Text style={styles.quote}>
            “Lo importante no es que un peregrino haga cosas extraordinarias, sino que haga las cosas ordinarias de modo extraordinario por amor a Cristo.”
          </Text>
        </View>
        <View style={{ height: SPACING.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  topbar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 8 },
  topTitle: { color: COLORS.ink, fontSize: 17, fontWeight: "700" },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  label: { color: COLORS.gold, fontSize: 11, fontWeight: "700", letterSpacing: 1.4 },
  title: { color: COLORS.ink, fontSize: 26, fontWeight: "700", marginTop: 6 },
  subtitle: { color: COLORS.inkSoft, fontSize: 13, fontStyle: "italic", marginTop: 6, marginBottom: SPACING.lg },
  heroCard: { borderRadius: RADIUS.xl, padding: SPACING.lg, marginBottom: SPACING.md, alignItems: "center" },
  heroLabel: { color: COLORS.gold, fontSize: 11, fontWeight: "800", letterSpacing: 1.4 },
  heroEmoji: { fontSize: 38, marginVertical: 8 },
  heroTitle: { color: COLORS.card, fontSize: 19, fontWeight: "800", textAlign: "center" },
  heroDesc: { color: "rgba(255,255,255,0.88)", fontSize: 13, lineHeight: 19, marginTop: 8, textAlign: "center" },
  heroScripture: { color: COLORS.gold, fontSize: 12, fontStyle: "italic", marginTop: 10, textAlign: "center" },
  heroBtn: { flexDirection: "row", gap: 8, alignItems: "center", backgroundColor: COLORS.card, paddingVertical: 10, paddingHorizontal: 18, borderRadius: RADIUS.md, marginTop: SPACING.md },
  heroBtnDone: { backgroundColor: COLORS.gold },
  heroBtnText: { color: COLORS.primary, fontWeight: "800", fontSize: 14 },
  horaCard: { flexDirection: "row", alignItems: "center", gap: 12, padding: SPACING.md, backgroundColor: "#3D5A47", borderRadius: RADIUS.lg, marginBottom: SPACING.sm },
  horaIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  horaLabel: { color: COLORS.gold, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  horaTitle: { color: COLORS.card, fontSize: 15, fontWeight: "700", marginTop: 2 },
  horaSub: { color: "rgba(255,255,255,0.75)", fontSize: 11, marginTop: 2 },
  horaBox: { backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.md, borderWidth: 1, borderColor: COLORS.border, gap: SPACING.sm },
  horaStep: { flexDirection: "row", gap: SPACING.sm, alignItems: "flex-start", paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  stepNum: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center" },
  stepNumText: { color: COLORS.card, fontWeight: "800", fontSize: 13 },
  stepTitle: { color: COLORS.ink, fontWeight: "700", fontSize: 14 },
  stepBody: { color: COLORS.inkSoft, fontSize: 13, marginTop: 2, lineHeight: 19 },
  h2: { color: COLORS.ink, fontSize: 17, fontWeight: "700", marginTop: SPACING.lg },
  h2Sub: { color: COLORS.muted, fontSize: 12, marginBottom: SPACING.md, fontStyle: "italic" },
  retosList: { gap: 8 },
  retoCard: { backgroundColor: COLORS.card, borderRadius: RADIUS.md, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border },
  retoCardDone: { backgroundColor: "#EFE6CF", borderColor: COLORS.gold },
  retoHead: { flexDirection: "row", alignItems: "center", gap: 10 },
  retoEmoji: { fontSize: 22 },
  retoTitle: { flex: 1, color: COLORS.ink, fontWeight: "700", fontSize: 14 },
  retoTitleDone: { color: COLORS.inkSoft, textDecorationLine: "line-through" },
  retoBody: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.border },
  retoDesc: { color: COLORS.inkSoft, fontSize: 13, lineHeight: 19 },
  retoScripture: { color: COLORS.primary, fontSize: 12, fontStyle: "italic", marginTop: 8 },
  doneBtn: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingVertical: 6, paddingHorizontal: 12, borderRadius: RADIUS.sm, borderWidth: 1, borderColor: COLORS.primary, marginTop: 10 },
  doneBtnOn: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  doneText: { color: COLORS.primary, fontWeight: "700", fontSize: 13 },
  quoteBox: { backgroundColor: "#FDF5EA", padding: SPACING.md, borderRadius: RADIUS.md, marginTop: SPACING.lg },
  quote: { color: COLORS.inkSoft, fontStyle: "italic", lineHeight: 22, fontSize: 14, textAlign: "center" },
});
