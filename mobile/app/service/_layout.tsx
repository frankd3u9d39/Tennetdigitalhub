import { Redirect, router, Stack } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconButton } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { theme } from "@/lib/theme";

// Opened straight from a link there is nothing to go back to, so fall back to Home.
const goBack = () => (router.canGoBack() ? router.back() : router.replace("/(tabs)"));

// Service flows open over the tabs. Each screen shows its own heading, so the bar only holds the back button.
export default function ServiceLayout() {
  const { session, loading, needsCode } = useAuth();

  if (loading) return null;
  if (!session) return <Redirect href="/(auth)/login" />;
  if (needsCode) return <Redirect href="/(auth)/two-factor" />;

  return (
    <Stack
      screenOptions={{
        header: () => (
          <View style={{ backgroundColor: theme.canvas }}>
            <HeaderBar />
          </View>
        ),
        contentStyle: { backgroundColor: theme.canvas, width: "100%", maxWidth: 560, alignSelf: "center" },
      }}
    />
  );
}

function HeaderBar() {
  const { top } = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: top + 10, paddingHorizontal: 18, width: "100%", maxWidth: 560, alignSelf: "center" }}>
      <IconButton icon="arrow-back" label="Go back" onPress={goBack} />
    </View>
  );
}
