import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="welcome" options={{ headerShown: false, animation: "fade" }} />
        <Stack.Screen name="prayer/[id]" options={{ headerShown: false, presentation: "card" }} />
        <Stack.Screen name="rosario" />
        <Stack.Screen name="viacrucis" />
        <Stack.Screen name="examen" />
        <Stack.Screen name="misa" />
        <Stack.Screen name="evangelio" />
        <Stack.Screen name="meditacion-diaria" />
        <Stack.Screen name="de-colores" />
        <Stack.Screen name="cuarto-dia" />
        <Stack.Screen name="tripie-auth" options={{ presentation: "modal" }} />
        <Stack.Screen name="tripie-dashboard" />
        <Stack.Screen name="tripie-registro" />
        <Stack.Screen name="hoja-servicio" />
      </Stack>
    </SafeAreaProvider>
  );
}
