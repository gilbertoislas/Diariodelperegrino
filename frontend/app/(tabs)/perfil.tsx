import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { storage } from "@/src/utils/storage";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

export default function Perfil() {
  const [darkMode, setDarkMode] = useState(false);
  const [notif, setNotif] = useState(true);
  const [voice, setVoice] = useState<"female" | "male">("female");
  const [fontSize, setFontSize] = useState<"sm" | "md" | "lg">("md");

  useEffect(() => {
    (async () => {
      setDarkMode((await storage.getItem<boolean>("pref_dark", false)) ?? false);
      setNotif((await storage.getItem<boolean>("pref_notif", true)) ?? true);
      const v = (await storage.getItem<string>("pref_voice", "female")) ?? "female";
      setVoice(v as any);
      const f = (await storage.getItem<string>("pref_fontsize", "md")) ?? "md";
      setFontSize(f as any);
    })();
  }, []);

  const save = async (k: string, v: any) => {
    await storage.setItem(k, v);
  };

  const resetTripie = () => {
    Alert.alert(
      "Borrar Tripié",
      "Esto eliminará tu cuenta y TODOS los registros del Tripié. Esta acción no se puede deshacer.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Borrar todo",
          style: "destructive",
          onPress: async () => {
            await storage.secureRemove("tripie_user");
            await storage.secureRemove("tripie_pass");
            await storage.removeItem("tripie_entries");
            Alert.alert("Listo", "Tripié borrado.");
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Perfil</Text>
        <Text style={styles.subtitle}>Configura tu experiencia espiritual</Text>

        <Section title="Preferencias">
          <Row
            icon="moon"
            label="Modo oscuro"
            right={
              <Switch
                testID="switch-dark"
                value={darkMode}
                onValueChange={(v) => {
                  setDarkMode(v);
                  save("pref_dark", v);
                }}
                trackColor={{ true: COLORS.primary, false: COLORS.border }}
              />
            }
          />
          <Row
            icon="notifications"
            label="Recordatorios"
            right={
              <Switch
                testID="switch-notif"
                value={notif}
                onValueChange={(v) => {
                  setNotif(v);
                  save("pref_notif", v);
                }}
                trackColor={{ true: COLORS.primary, false: COLORS.border }}
              />
            }
          />
        </Section>

        <Section title="Audio">
          <View style={styles.row}>
            <Ionicons name="mic" size={20} color={COLORS.primary} />
            <Text style={styles.rowLabel}>Voz de lectura</Text>
          </View>
          <View style={styles.segment}>
            <SegBtn label="Femenina" active={voice === "female"} onPress={() => { setVoice("female"); save("pref_voice", "female"); }} testID="voice-female" />
            <SegBtn label="Masculina" active={voice === "male"} onPress={() => { setVoice("male"); save("pref_voice", "male"); }} testID="voice-male" />
          </View>
        </Section>

        <Section title="Lectura">
          <View style={styles.row}>
            <Ionicons name="text" size={20} color={COLORS.primary} />
            <Text style={styles.rowLabel}>Tamaño de fuente</Text>
          </View>
          <View style={styles.segment}>
            <SegBtn label="A" active={fontSize === "sm"} onPress={() => { setFontSize("sm"); save("pref_fontsize", "sm"); }} testID="font-sm" />
            <SegBtn label="A+" active={fontSize === "md"} onPress={() => { setFontSize("md"); save("pref_fontsize", "md"); }} testID="font-md" />
            <SegBtn label="A++" active={fontSize === "lg"} onPress={() => { setFontSize("lg"); save("pref_fontsize", "lg"); }} testID="font-lg" />
          </View>
        </Section>

        <Section title="Privacidad">
          <TouchableOpacity style={styles.dangerBtn} onPress={resetTripie} testID="reset-tripie-btn">
            <Ionicons name="trash" size={18} color="#B91C1C" />
            <Text style={styles.dangerText}>Borrar datos del Tripié</Text>
          </TouchableOpacity>
        </Section>

        <Text style={styles.footer}>Guía del Peregrino · v1.0{"\n"}Hecho con fe ✝</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, children }: any) {
  return (
    <View style={{ marginTop: SPACING.lg }}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

function Row({ icon, label, right }: any) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={20} color={COLORS.primary} />
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={{ flex: 1 }} />
      {right}
    </View>
  );
}

function SegBtn({ label, active, onPress, testID }: any) {
  return (
    <TouchableOpacity testID={testID} onPress={onPress} style={[styles.segBtn, active && styles.segBtnActive]}>
      <Text style={[styles.segBtnText, active && styles.segBtnTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  title: { color: COLORS.ink, fontSize: 28, fontWeight: "700" },
  subtitle: { color: COLORS.inkSoft, fontSize: 14, marginTop: 4, fontStyle: "italic" },
  sectionTitle: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginBottom: SPACING.sm,
    textTransform: "uppercase",
  },
  sectionCard: { backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
  rowLabel: { color: COLORS.ink, fontSize: 15, fontWeight: "500" },
  segment: { flexDirection: "row", gap: 6, marginTop: 8 },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.sm, backgroundColor: COLORS.bg, alignItems: "center" },
  segBtnActive: { backgroundColor: COLORS.primary },
  segBtnText: { color: COLORS.inkSoft, fontWeight: "600" },
  segBtnTextActive: { color: COLORS.card },
  dangerBtn: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 8 },
  dangerText: { color: "#B91C1C", fontSize: 15, fontWeight: "600" },
  footer: { textAlign: "center", color: COLORS.muted, fontSize: 12, marginTop: SPACING.xl, lineHeight: 18 },
});
