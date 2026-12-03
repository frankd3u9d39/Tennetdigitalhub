import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "@/lib/auth";
import { theme } from "@/lib/theme";

export default function Index() {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: theme.canvas }}>
        <ActivityIndicator color={theme.accent} size="large" />
      </View>
    );
  }
  return <Redirect href={session ? "/(tabs)" : "/(auth)/login"} />;
}
