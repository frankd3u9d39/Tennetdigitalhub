import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Lexend_400Regular, Lexend_500Medium, Lexend_600SemiBold, useFonts } from "@expo-google-fonts/lexend";
import { AuthProvider } from "@/lib/auth";
import { PricesProvider } from "@/lib/prices";
import { theme } from "@/lib/theme";

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Lexend_400Regular, Lexend_500Medium, Lexend_600SemiBold });

  return (
    <SafeAreaProvider style={{ flex: 1, backgroundColor: theme.canvas }}>
      <StatusBar style="dark" />
      {/* If the font can't load, carry on with the system one rather than a blank screen. */}
      {fontsLoaded || fontError ? (
        <AuthProvider>
          <PricesProvider>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: theme.canvas },
                animation: "fade",
              }}
            />
          </PricesProvider>
        </AuthProvider>
      ) : null}
    </SafeAreaProvider>
  );
}
