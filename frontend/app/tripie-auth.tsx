import { useState } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { storage } from "@/src/utils/storage";
import { COLORS, SPACING, RADIUS } from "@/src/theme";

// Simple deterministic hash (sufficient for local device-only auth, not transmitted)
function hash(str: string): string {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = (h * 33) ^ str.charCodeAt(i);
  return (h >>> 0).toString(16);
}

export default function TripieAuth() {
  const { mode } = useLocalSearchParams<{ mode: string }>();
  const router = useRouter();
  const isRegister = mode === "register";
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [pass2, setPass2] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!user.trim() || !pass) {
      Alert.alert("Atención", "Usuario y contraseña son obligatorios.");
      return;
    }
    if (pass.length < 4) {
      Alert.alert("Atención", "La contraseña debe tener al menos 4 caracteres.");
      return;
    }
    setLoading(true);
    try {
      if (isRegister) {
        if (pass !== pass2) {
          Alert.alert("Atención", "Las contraseñas no coinciden.");
          setLoading(false);
          return;
        }
        await storage.secureSet("tripie_user", user.trim());
        await storage.secureSet("tripie_pass", hash(pass));
        router.replace("/tripie-dashboard");
      } else {
        const su = (await storage.secureGet<string>("tripie_user", "")) ?? "";
        const sp = (await storage.secureGet<string>("tripie_pass", "")) ?? "";
        if (su === user.trim() && sp === hash(pass)) {
          router.replace("/tripie-dashboard");
        } else {
          Alert.alert("Error", "Usuario o contraseña incorrectos.");
        }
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

        <View style={styles.container}>
          <View style={styles.iconCircle}>
            <Ionicons name={isRegister ? "person-add" : "lock-open"} size={48} color={COLORS.primary} />
          </View>
          <Text style={styles.title}>{isRegister ? "Crear cuenta" : "Bienvenido de vuelta"}</Text>
          <Text style={styles.subtitle}>
            {isRegister ? "Tu información se guarda solo en este dispositivo" : "Ingresa tus credenciales del Tripié"}
          </Text>

          <TextInput
            testID="input-user"
            placeholder="Nombre de usuario"
            placeholderTextColor={COLORS.muted}
            value={user}
            onChangeText={setUser}
            autoCapitalize="none"
            style={styles.input}
          />
          <TextInput
            testID="input-pass"
            placeholder="Contraseña"
            placeholderTextColor={COLORS.muted}
            value={pass}
            onChangeText={setPass}
            secureTextEntry
            style={styles.input}
          />
          {isRegister && (
            <TextInput
              testID="input-pass2"
              placeholder="Confirmar contraseña"
              placeholderTextColor={COLORS.muted}
              value={pass2}
              onChangeText={setPass2}
              secureTextEntry
              style={styles.input}
            />
          )}

          <TouchableOpacity testID="submit-btn" onPress={submit} style={styles.btn} disabled={loading}>
            <Text style={styles.btnText}>{isRegister ? "Crear cuenta" : "Entrar"}</Text>
          </TouchableOpacity>

          <Text style={styles.note}>
            🔒 Tus datos del Tripié están protegidos con cifrado del dispositivo. Nunca se envían a ningún servidor.
          </Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  topbar: { flexDirection: "row", justifyContent: "flex-end" },
  container: { flex: 1, padding: SPACING.lg, alignItems: "center", paddingTop: SPACING.lg },
  iconCircle: { width: 96, height: 96, borderRadius: 48, backgroundColor: "#F7EBE9", alignItems: "center", justifyContent: "center", marginBottom: SPACING.md },
  title: { color: COLORS.ink, fontSize: 24, fontWeight: "700", textAlign: "center" },
  subtitle: { color: COLORS.inkSoft, fontSize: 14, textAlign: "center", marginTop: 4, marginBottom: SPACING.xl, paddingHorizontal: SPACING.lg },
  input: { width: "100%", backgroundColor: COLORS.card, padding: SPACING.md, borderRadius: RADIUS.md, marginBottom: SPACING.sm, borderWidth: 1, borderColor: COLORS.border, color: COLORS.ink, fontSize: 16 },
  btn: { width: "100%", backgroundColor: COLORS.primary, padding: SPACING.md, borderRadius: RADIUS.md, alignItems: "center", marginTop: SPACING.sm },
  btnText: { color: COLORS.card, fontSize: 16, fontWeight: "700" },
  note: { color: COLORS.muted, fontSize: 12, textAlign: "center", marginTop: SPACING.lg, lineHeight: 18, paddingHorizontal: SPACING.md },
});
