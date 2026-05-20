import { useState } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Audio } from "expo-av";
import { login, register } from "@/src/utils/auth";
import { notify } from "@/src/utils/confirm";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

const DE_COLORES_MP3 = "https://customer-assets.emergentagent.com/job_guia-fe-diaria/artifacts/xmtaf0hn_De%20Colores%20Inicio.mp3";

export default function TripieAuth() {
  const { mode, redirect } = useLocalSearchParams<{ mode: string; redirect?: string }>();
  const router = useRouter();
  const isRegister = mode === "register";
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [pass2, setPass2] = useState("");
  const [cursillo, setCursillo] = useState("");
  const [loading, setLoading] = useState(false);

  const goNext = () => {
    if (redirect === "examen") router.replace("/examen");
    else if (redirect === "examen-historial") router.replace("/examen-historial");
    else if (redirect === "cuarto-dia") router.replace("/cuarto-dia");
    else if (redirect === "confesion") router.replace("/confesion");
    else if (redirect === "confesion-historial") router.replace("/confesion-historial");
    else router.replace("/tripie-dashboard");
  };

  const playDeColores = async () => {
    try {
      await Audio.setAudioModeAsync({ playsInSilentModeIOS: true, shouldDuckAndroid: true });
      const { sound } = await Audio.Sound.createAsync({ uri: DE_COLORES_MP3 }, { shouldPlay: true, volume: 1.0 });
      sound.setOnPlaybackStatusUpdate((status: any) => {
        if (status.didJustFinish) {
          sound.unloadAsync().catch(() => {});
        }
      });
    } catch (e) {
      console.log("De Colores audio failed", e);
    }
  };

  const submit = async () => {
    if (!user.trim() || !pass) {
      notify("Atención", "Usuario y contraseña son obligatorios.");
      return;
    }
    if (pass.length < 4) {
      notify("Atención", "La contraseña debe tener al menos 4 caracteres.");
      return;
    }
    setLoading(true);
    try {
      if (isRegister) {
        if (pass !== pass2) {
          notify("Atención", "Las contraseñas no coinciden.");
          setLoading(false);
          return;
        }
        if (!cursillo.trim()) {
          notify("Atención", "Por favor ingresa tu número de cursillo.");
          setLoading(false);
          return;
        }
        await register(user, pass, cursillo);
        playDeColores();
        notify(
          "¡De Colores! 🌈",
          `¡El Cursillo #${cursillo.trim()} es el MEJOR!\n\n¡Bienvenido, ${user.trim()}!\nQue sigas siendo fermento en tu ambiente. ✝`
        );
        setTimeout(goNext, 100);
      } else {
        const ok = await login(user, pass);
        if (ok) goNext();
        else notify("Error", "Usuario o contraseña incorrectos.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <View style={styles.topbar}>
          <TouchableOpacity onPress={() => router.back()} testID="back-btn" style={{ padding: 8 }}>
            <Ionicons name="close" size={28} color={COLORS.ink} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.iconCircle}>
            <Ionicons name={isRegister ? "person-add" : "lock-open"} size={48} color={COLORS.primary} />
          </View>
          <Text style={styles.title}>{isRegister ? "Crear cuenta" : "Bienvenido de vuelta"}</Text>
          <Text style={styles.subtitle}>
            {isRegister ? "Tu información se guarda solo en este dispositivo" : "Ingresa tus credenciales del Tripié"}
          </Text>

          <TextInput testID="input-user" placeholder="Nombre de usuario" placeholderTextColor={COLORS.muted} value={user} onChangeText={setUser} autoCapitalize="none" style={styles.input} />
          <TextInput testID="input-pass" placeholder="Contraseña" placeholderTextColor={COLORS.muted} value={pass} onChangeText={setPass} secureTextEntry style={styles.input} />
          {isRegister && (
            <>
              <TextInput testID="input-pass2" placeholder="Confirmar contraseña" placeholderTextColor={COLORS.muted} value={pass2} onChangeText={setPass2} secureTextEntry style={styles.input} />
              <TextInput testID="input-cursillo" placeholder="Número de cursillo (ej. 245)" placeholderTextColor={COLORS.muted} value={cursillo} onChangeText={setCursillo} keyboardType="number-pad" style={styles.input} />
            </>
          )}

          <TouchableOpacity testID="submit-btn" onPress={submit} style={styles.btn} disabled={loading}>
            <Text style={styles.btnText}>{isRegister ? "Crear cuenta" : "Entrar"}</Text>
          </TouchableOpacity>

          <Text style={styles.note}>🔒 Tus datos están protegidos con cifrado del dispositivo. Nunca se envían a ningún servidor.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  topbar: { flexDirection: "row", justifyContent: "flex-end" },
  container: { padding: SPACING.lg, alignItems: "center", paddingBottom: SPACING.xxl },
  iconCircle: { width: 96, height: 96, borderRadius: 48, backgroundColor: "#F7EBE9", alignItems: "center", justifyContent: "center", marginBottom: SPACING.md },
  title: { color: COLORS.ink, fontSize: 24, fontWeight: "700", textAlign: "center" },
  subtitle: { color: COLORS.inkSoft, fontSize: 14, textAlign: "center", marginTop: 4, marginBottom: SPACING.xl, paddingHorizontal: SPACING.lg },
  input: { width: "100%", backgroundColor: COLORS.card, padding: SPACING.md, borderRadius: RADIUS.md, marginBottom: SPACING.sm, borderWidth: 1, borderColor: COLORS.border, color: COLORS.ink, fontSize: 16 },
  btn: { width: "100%", backgroundColor: COLORS.primary, padding: SPACING.md, borderRadius: RADIUS.md, alignItems: "center", marginTop: SPACING.sm },
  btnText: { color: COLORS.card, fontSize: 16, fontWeight: "700" },
  note: { color: COLORS.muted, fontSize: 12, textAlign: "center", marginTop: SPACING.lg, lineHeight: 18, paddingHorizontal: SPACING.md },
});
