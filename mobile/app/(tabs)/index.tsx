import { useCallback, useState } from "react";
import { useFocusEffect, router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { api, type AccountSnapshot } from "@/lib/api";
import { formatNaira } from "@/lib/format";
import { usePrices } from "@/lib/prices";
import { getService, type ServiceId } from "@/lib/services";
import { theme } from "@/lib/theme";
import { BalanceArt, StackArt } from "@/components/Shapes";
import { Block, Card, IconButton, LedgerRow, SectionTitle, TabScreen, Tag, Text } from "@/components/ui";
import { ServiceGrid } from "@/components/ServiceGrid";
import { sameDay, WeekStrip } from "@/components/WeekStrip";

const QUICK_BILLS: ServiceId[] = ["data", "electricity", "cable"];

const open = (id: ServiceId) => router.push(getService(id).href as never);

export default function Dashboard() {
  const [data, setData] = useState<AccountSnapshot | null>(null);
  const [error, setError] = useState("");
  const [day, setDay] = useState<Date | null>(null);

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

  const firstName = data?.user.name?.split(" ")[0];
  const ledger = data?.ledger ?? [];
  const shown = day ? ledger.filter((l) => sameDay(new Date(l.createdAt), day)) : ledger.slice(0, 5);
  const balance = data ? formatNaira(data.balance) : "—";
  const today = new Date().toLocaleDateString("en-NG", { day: "numeric", month: "short" });
  const prices = usePrices();
  const nin = getService("nin-lookup");
  const airtime = getService("airtime");

  return (
    <TabScreen onRefresh={load}>
      <View style={styles.header}>
        <Pressable onPress={() => router.push("/(tabs)/settings")} accessibilityRole="button" accessibilityLabel="Your profile" style={styles.avatar}>
          {firstName ? (
            <Text style={{ fontSize: 18, fontWeight: "500", color: theme.ink }}>{firstName[0].toUpperCase()}</Text>
          ) : (
            <Ionicons name="person" size={20} color={theme.ink} />
          )}
        </Pressable>
        <View style={{ flex: 1, alignItems: "center" }}>
          <Text numberOfLines={1} style={{ fontSize: 16, fontWeight: "500", color: theme.ink }}>{firstName ? `Hello, ${firstName}` : "Hello"}</Text>
          <Text style={{ fontSize: 13.5, color: theme.inkMuted }}>{`Today ${today}`}</Text>
        </View>
        <IconButton icon="search-outline" label="Search services" onPress={() => router.push("/service/search")} />
      </View>

      <Block tone="lilac" style={{ minHeight: 178, justifyContent: "space-between" }}>
        <View pointerEvents="none" style={{ position: "absolute", right: -6, top: 4 }}>
          <StackArt size={146} />
        </View>
        <View style={{ gap: 2 }}>
          <Text style={{ fontSize: 14, color: theme.ink }}>Available balance</Text>
          <Text style={{ fontSize: balance.length > 9 ? 27 : 36, lineHeight: 44, letterSpacing: -1, fontWeight: "600", color: theme.ink }}>{balance}</Text>
        </View>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <HeroButton label="Fund" dark onPress={() => router.push("/(tabs)/wallet?tab=fund")} />
          <HeroButton label="Withdraw" onPress={() => router.push("/(tabs)/wallet?tab=withdraw")} />
        </View>
      </Block>

      {error ? (
        <Card style={{ backgroundColor: theme.dangerSoft }}>
          <Text style={{ color: theme.danger, fontSize: 13.5, lineHeight: 19 }}>{error}</Text>
        </Card>
      ) : null}

      <WeekStrip activity={ledger.map((l) => l.createdAt)} selected={day} onSelect={(d) => setDay((cur) => (cur && sameDay(cur, d) ? null : d))} />

      <View style={{ gap: 12 }}>
        <SectionTitle>Quick start</SectionTitle>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Block tone="orange" onPress={() => open("nin-lookup")} label={nin.title} style={{ flex: 1.15, minHeight: 236, justifyContent: "space-between" }}>
            <View style={{ gap: 16 }}>
              <Tag>{formatNaira(prices.identity.nin)}</Tag>
              <View style={{ gap: 6 }}>
                <Text style={styles.tileTitle}>NIN check</Text>
                <Text style={styles.tileText}>{nin.desc}</Text>
              </View>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <View style={styles.tileIcon}>
                <Ionicons name={nin.icon} size={20} color={theme.onDark} />
              </View>
              <Text style={{ fontSize: 14, fontWeight: "500", color: theme.ink }}>Verify now</Text>
            </View>
          </Block>
          <View style={{ flex: 1, gap: 10 }}>
            <Block tone="sky" onPress={() => open("airtime")} label={airtime.title} style={{ flex: 1, minHeight: 150, gap: 14 }}>
              <View pointerEvents="none" style={{ position: "absolute", right: -4, bottom: 0 }}>
                <BalanceArt size={56} />
              </View>
              <Tag>Top up</Tag>
              <View style={{ gap: 4 }}>
                <Text style={styles.tileTitle}>Airtime</Text>
                <Text style={styles.tileText}>All networks</Text>
              </View>
            </Block>
            <Block tone="pink" style={{ height: 76, paddingHorizontal: 8, gap: 5, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              {QUICK_BILLS.map((id) => {
                const s = getService(id);
                return (
                  <Pressable key={id} onPress={() => open(id)} accessibilityRole="button" accessibilityLabel={s.title} hitSlop={4} style={({ pressed }) => [styles.bill, pressed && { opacity: 0.7 }]}>
                    <Ionicons name={s.icon} size={18} color={theme.ink} />
                  </Pressable>
                );
              })}
            </Block>
          </View>
        </View>
      </View>

      <View style={{ gap: 12 }}>
        <SectionTitle>All services</SectionTitle>
        <ServiceGrid />
      </View>

      <View style={{ gap: 12 }}>
        <SectionTitle action={day ? { label: "Show recent", onPress: () => setDay(null) } : { label: "See all", onPress: () => router.push("/service/history") }}>
          {day ? `Activity, ${day.toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short" })}` : "Recent activity"}
        </SectionTitle>
        <Card style={{ padding: 0, overflow: "hidden" }}>
          {shown.length === 0 ? (
            <Text style={{ padding: 18, color: theme.inkMuted, fontSize: 14, lineHeight: 20 }}>
              {day ? "No transactions on this day." : data ? "No transactions yet. Fund your wallet to get started." : "Your transactions will show here."}
            </Text>
          ) : (
            shown.map((l, i) => <LedgerRow key={l.id} entry={l} first={i === 0} />)
          )}
        </Card>
      </View>
    </TabScreen>
  );
}

function HeroButton({ label, onPress, dark }: { label: string; onPress: () => void; dark?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.heroButton, { backgroundColor: dark ? theme.dark : "rgba(255,255,255,0.55)" }, pressed && { opacity: 0.8 }]}
    >
      <Text style={{ fontSize: 14, fontWeight: "500", color: dark ? theme.onDark : theme.ink }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: "#cdbfff", alignItems: "center", justifyContent: "center" },
  heroButton: { height: 44, paddingHorizontal: 18, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  tileTitle: { fontSize: 20, letterSpacing: -0.4, fontWeight: "500", color: theme.ink },
  tileText: { fontSize: 13, lineHeight: 18, color: theme.ink },
  tileIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: theme.dark, alignItems: "center", justifyContent: "center" },
  bill: { flex: 1, maxWidth: 38, aspectRatio: 1, borderRadius: 19, backgroundColor: theme.surface, alignItems: "center", justifyContent: "center" },
});
