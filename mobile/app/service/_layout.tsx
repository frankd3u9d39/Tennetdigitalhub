import { Stack } from "expo-router";
import { theme } from "@/lib/theme";

// Individual service flows open as pushed screens with a back header, over the tabs.
export default function ServiceLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.surface },
        headerTintColor: theme.ink,
        headerTitleStyle: { fontWeight: "600", fontSize: 16 },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.canvas },
      }}
    />
  );
}
