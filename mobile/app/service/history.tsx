import { useCallback, useState } from "react";
import { Stack, useFocusEffect } from "expo-router";
import { RefreshControl, ScrollView, View } from "react-native";
import { api, type AccountSnapshot, type LedgerEntry } from "@/lib/api";
import { theme } from "@/lib/theme";
import { Card, Chip, LedgerRow, PageTitle, Text } from "@/components/ui";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "credit", label: "Money in" },
  { key: "debit", label: "Money out" },
] as const;

export default function History() {
  const [ledger, setLedger] = useState<LedgerEntry[] | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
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

  const shown = (ledger ?? []).filter((l) => filter === "all" || l.direction === filter);

  return (
    <>
      <Stack.Screen options={{ title: "Transaction history" }} />
      <ScrollView
        contentContainerStyle={{ padding: 18, gap: 16 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} tintColor={theme.ink} />}
      >
        <PageTitle title="Transactions" />
        <View style={{ flexDirection: "row", gap: 8 }}>
          {FILTERS.map((f) => <Chip key={f.key} label={f.label} on={filter === f.key} onPress={() => setFilter(f.key)} />)}
        </View>
        {error ? <Text style={{ color: theme.danger, fontSize: 13.5 }}>{error}</Text> : null}
        {ledger || !error ? (
          <Card style={{ padding: 0, overflow: "hidden" }}>
            {shown.length === 0 ? (
              <Text style={{ padding: 18, color: theme.inkMuted, fontSize: 14 }}>{!ledger ? "Loading…" : ledger.length === 0 ? "No transactions yet." : "Nothing in this view."}</Text>
            ) : (
              shown.map((l, i) => <LedgerRow key={l.id} entry={l} first={i === 0} detailed />)
            )}
          </Card>
        ) : null}
      </ScrollView>
    </>
  );
}
