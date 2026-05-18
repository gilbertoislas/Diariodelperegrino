// Cross-platform confirm helper.
// React Native Alert.alert on web only triggers the first/default button;
// destructive actions silently fail. This helper uses window.confirm on web.
import { Alert, Platform } from "react-native";

export function confirm(
  title: string,
  message: string,
  onConfirm: () => void,
  options?: { confirmText?: string; cancelText?: string; destructive?: boolean }
) {
  const confirmText = options?.confirmText ?? "Aceptar";
  const cancelText = options?.cancelText ?? "Cancelar";

  if (Platform.OS === "web") {
    const ok = typeof window !== "undefined" && window.confirm(`${title}\n\n${message}`);
    if (ok) onConfirm();
    return;
  }

  Alert.alert(title, message, [
    { text: cancelText, style: "cancel" },
    {
      text: confirmText,
      style: options?.destructive ? "destructive" : "default",
      onPress: onConfirm,
    },
  ]);
}

export function notify(title: string, message?: string) {
  if (Platform.OS === "web") {
    if (typeof window !== "undefined") window.alert(message ? `${title}\n\n${message}` : title);
    return;
  }
  Alert.alert(title, message);
}
