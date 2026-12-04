import { useCallback, useState } from "react";
import { useFocusEffect, router } from "expo-router";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { api, type AccountSnapshot } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useAuth } from "@/lib/auth";
import { theme } from "@/lib/theme";
import { Button, Card } from "@/components/ui";

export default function Settings() {
  const { signOut } = useAuth();
  const [user, setUser] = useState<AccountSnapshot["user"] | null>(null);

  const load = useCallback(async () => {
    try {
      const d = await api<AccountSnapshot>("/api/account");
      setUser(d.user);
    } catch {
      /* ignore */
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const confirmSignOut = () => {
    Alert.alert("Sign out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.canvas }} edges={["top"]}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 16 }}>
        <Text style={{ fontSize: 22, fontWeight: "700", color: theme.ink }}>Settings</Text>

        <Card style={{ gap: 12 }}>
          <Row label="Name" value={user?.name ?? "—"} />
          <Row label="Email" value={user?.email ?? "—"} />
          <Row label="Account ref" value={user?.reference ?? "—"} />
          <Row label="Member since" value={user ? formatDate(user.memberSince) : "—"} />
        </Card>

        <Pressable
          onPress={() => router.push("/service/history")}
          style={({ pressed }) => [
            { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, borderRadius: 14, padding: 16 },
            pressed && { opacity: 0.85 },
          ]}
        >
          <Ionicons name="time-outline" size={20} color={theme.accent} />
          <Text style={{ flex: 1, color: theme.ink, fontSize: 14.5 }}>Transaction history</Text>
          <Ionicons name="chevron-forward" size={16} color={theme.inkFaint} />
        </Pressable>

        <Button label="Sign out" variant="secondary" onPress={confirmSignOut} />

        <Text style={{ fontSize: 11.5, color: theme.inkFaint, textAlign: "center" }}>Tennet Digital Services · Mobile</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
      <Text style={{ fontSize: 13, color: theme.inkFaint }}>{label}</Text>
      <Text style={{ fontSize: 13.5, color: theme.ink, fontWeight: "500", flexShrink: 1, textAlign: "right" }}>{value}</Text>
    </View>
  );
}
