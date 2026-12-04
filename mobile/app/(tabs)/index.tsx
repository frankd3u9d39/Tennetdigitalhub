import { useCallback, useState } from "react";
import { useFocusEffect, router } from "expo-router";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { api, type AccountSnapshot } from "@/lib/api";
import { formatNaira, formatDate } from "@/lib/format";
import { theme } from "@/lib/theme";
import { Card } from "@/components/ui";

const actions = [
  { label: "Fund", icon: "add-circle-outline" as const, href: "/(tabs)/wallet" as const },
  { label: "Verify", icon: "finger-print-outline" as const, href: "/(tabs)/verify" as const },
  { label: "History", icon: "time-outline" as const, href: "/service/history" as const },
];

export default function Dashboard() {
  const [data, setData] = useState<AccountSnapshot | null>(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await api<AccountSnapshot>("/api/account"));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load your account.");
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const firstName = data?.user.name?.split(" ")[0];
  const recent = data?.ledger.slice(0, 5) ?? [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.canvas }} edges={["top"]}>
      <ScrollView
        contentContainerStyle={{ padding: 18, gap: 16 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.accent} />}
      >
        <View>
          <Text style={{ fontSize: 13, color: theme.inkMuted }}>Welcome back{firstName ? "," : ""}</Text>
          <Text style={{ fontSize: 22, fontWeight: "700", color: theme.ink }}>{firstName ?? "there"}</Text>
        </View>

        <Card style={{ backgroundColor: theme.surfaceRaised }}>
          <Text style={{ fontSize: 12, color: theme.inkFaint, textTransform: "uppercase", letterSpacing: 1 }}>
            Available balance
          </Text>
          <Text style={{ fontSize: 36, fontWeight: "700", color: theme.ink, marginTop: 4 }}>
            {data ? formatNaira(data.balance) : "—"}
          </Text>
          <View style={{ flexDirection: "row", gap: 10, marginTop: 16 }}>
            {actions.map((a) => (
              <Pressable
                key={a.label}
                onPress={() => router.push(a.href)}
                style={({ pressed }) => [
                  { flex: 1, alignItems: "center", gap: 6, paddingVertical: 12, borderRadius: theme.radius, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Ionicons name={a.icon} size={22} color={theme.accent} />
                <Text style={{ fontSize: 12.5, color: theme.ink, fontWeight: "500" }}>{a.label}</Text>
              </Pressable>
            ))}
          </View>
        </Card>

        {error ? (
          <Card style={{ backgroundColor: theme.dangerSoft, borderColor: theme.danger }}>
            <Text style={{ color: theme.danger, fontSize: 13 }}>{error}</Text>
          </Card>
        ) : null}

        <View style={{ gap: 10 }}>
          <Text style={{ fontSize: 15, fontWeight: "600", color: theme.ink }}>Recent activity</Text>
          <Card style={{ padding: 0 }}>
            {recent.length === 0 ? (
              <Text style={{ padding: 18, color: theme.inkFaint, fontSize: 13.5 }}>Nothing yet.</Text>
            ) : (
              recent.map((l, i) => (
                <View
                  key={l.id}
                  style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: theme.border }}
                >
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={{ color: theme.ink, fontSize: 13.5 }} numberOfLines={1}>{l.label}</Text>
                    <Text style={{ color: theme.inkFaint, fontSize: 11.5 }}>{formatDate(l.createdAt)}</Text>
                  </View>
                  <Text style={{ color: l.direction === "credit" ? theme.success : theme.ink, fontSize: 13.5, fontWeight: "600" }}>
                    {l.direction === "credit" ? "+" : "−"}
                    {formatNaira(l.amount)}
                  </Text>
                </View>
              ))
            )}
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
