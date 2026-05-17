import { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import { View, ActivityIndicator } from "react-native";
import { hasAccount, getUserName, getCursillo, lock } from "@/src/utils/auth";
import { COLORS } from "@/src/theme";

export default function Index() {
  const [route, setRoute] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      // Always lock session at app boot — Examen/Tripié must re-ask
      await lock();
      const exists = await hasAccount();
      if (exists) {
        const name = await getUserName();
        const cursillo = await getCursillo();
        setRoute(`/welcome?name=${encodeURIComponent(name)}&cursillo=${encodeURIComponent(cursillo)}`);
      } else {
        setRoute("/(tabs)");
      }
    })();
  }, []);

  if (!route) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.bg }}>
        <ActivityIndicator color={COLORS.primary} />
      </View>
    );
  }
  return <Redirect href={route as any} />;
}
