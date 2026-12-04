import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { api, type AccountSnapshot, type LedgerEntry } from "@/lib/api";
import { formatNaira, formatDate } from "@/lib/format";
import { theme } from "@/lib/theme";
import { Badge, Card } from "@/components/ui";

export default function History() {
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const d = await api<AccountSnapshot>("/api/account");
      setLedger(d.ledger);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load history.");
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.canvas }} edges={["top"]}>
      <ScrollView
        contentContainerStyle={{ padding: 18, gap: 14 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} tintColor={theme.accent} />}
      >
        <Text style={{ fontSize: 22, fontWeight: "700", color: theme.ink }}>History</Text>
        {error ? <Text style={{ color: theme.danger, fontSize: 13 }}>{error}</Text> : null}
        {ledger.length === 0 && !error ? (
          <Card><Text style={{ color: theme.inkFaint, fontSize: 13.5 }}>No transactions yet.</Text></Card>
        ) : null}
        {ledger.map((l) => (
          <Card key={l.id} style={{ gap: 8 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.ink, fontSize: 14.5, fontWeight: "500" }}>{l.label}</Text>
                {l.detail ? <Text style={{ color: theme.inkFaint, fontSize: 12 }} numberOfLines={2}>{l.detail}</Text> : null}
                <Text style={{ color: theme.inkFaint, fontSize: 11.5, marginTop: 2 }}>{formatDate(l.createdAt)}</Text>
              </View>
              <Text style={{ color: l.direction === "credit" ? theme.success : theme.ink, fontSize: 15, fontWeight: "700" }}>
                {l.direction === "credit" ? "+" : "−"}{formatNaira(l.amount)}
              </Text>
            </View>
            <Badge status={l.status} />
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
