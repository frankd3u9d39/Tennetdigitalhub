import { useCallback, useState } from "react";
import { useFocusEffect, router } from "expo-router";
import { Alert, Platform, Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { api, type AccountSnapshot } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { theme } from "@/lib/theme";
import { Button, Card, Block, PageTitle, TabScreen, Text } from "@/components/ui";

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

  const leave = async () => {
    await signOut();
    router.replace("/(auth)/login");
  };

  const confirmSignOut = () => {
    // React Native's Alert does nothing in a browser.
    if (Platform.OS === "web") {
      if (window.confirm("Are you sure you want to sign out?")) leave();
      return;
    }
    Alert.alert("Sign out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: leave,
      },
    ]);
  };

  return (
    <TabScreen onRefresh={load}>
      <PageTitle title="Profile" />

      <Block tone="lilac" style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: theme.dark, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontSize: 22, fontWeight: "500", color: theme.onDark }}>{user?.name?.[0]?.toUpperCase() ?? "–"}</Text>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text numberOfLines={1} style={{ fontSize: 20, letterSpacing: -0.4, fontWeight: "500", color: theme.ink }}>{user?.name ?? "Your account"}</Text>
          <Text numberOfLines={1} style={{ fontSize: 13.5, color: theme.ink }}>{user?.email ?? ""}</Text>
        </View>
      </Block>

      <Card style={{ gap: 12 }}>
        <Row label="Account ref" value={user?.reference ?? "—"} />
        <Row label="Member since" value={user?.memberSince ? new Date(user.memberSince).toLocaleDateString("en-NG", { month: "long", year: "numeric" }) : "—"} />
      </Card>

      <Pressable
        onPress={() => router.push("/service/history")}
        accessibilityRole="button"
        style={({ pressed }) => [
          { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: theme.surface, borderRadius: theme.radiusLg, padding: 18 },
          pressed && { opacity: 0.85 },
        ]}
      >
        <Ionicons name="time-outline" size={22} color={theme.ink} />
        <Text style={{ flex: 1, color: theme.ink, fontSize: 14.5 }}>Transaction history</Text>
        <Ionicons name="chevron-forward" size={16} color={theme.inkFaint} />
      </Pressable>

      <Button label="Sign out" variant="secondary" onPress={confirmSignOut} />

      <Text style={{ fontSize: 12.5, lineHeight: 18, color: theme.inkFaint, textAlign: "center" }}>Tennet Digital Services · Mobile</Text>
    </TabScreen>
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
