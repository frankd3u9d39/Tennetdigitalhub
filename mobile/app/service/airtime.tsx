import { useState } from "react";
import { Stack } from "expo-router";
import { ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { api } from "@/lib/api";
import { formatNaira } from "@/lib/format";
import { usePrices, useReloadPrices, withFee } from "@/lib/prices";
import { theme } from "@/lib/theme";
import { Button, Card, Field, Input, ServiceHero, Chip, Text } from "@/components/ui";
import { Fee, NetworkChips, useNetworks, type NetworkOption } from "@/components/bills";

const PRESETS = ["100", "200", "500", "1000"];

export default function Airtime() {
  const { options, loading, error: netError } = useNetworks("airtime");
  const [net, setNet] = useState<NetworkOption | null>(null);
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const markup = usePrices().markup.airtime;
  const reloadPrices = useReloadPrices();
  const total = withFee(Number(amount) || 0, markup);

  const submit = async () => {
    setError("");
    setDone("");
    if (!net) { setError("Choose a network."); return; }
    if (!/^0\d{10}$/.test(phone)) { setError("Enter a valid 11-digit phone number."); return; }
    const n = Number(amount);
    if (!Number.isInteger(n) || n < 50) { setError("Enter an amount of at least ₦50."); return; }
    setBusy(true);
    try {
      const r = await api<{ reference: string; status: string }>("/api/bills/pay", {
        method: "POST",
        body: { kind: "airtime", network: net.network, provider: net.provider, customerId: phone, amountNaira: n, expectedChargeNaira: total },
      });
      setDone(`${formatNaira(n)} ${net.label} airtime to ${phone} ${r.status === "successful" ? "was delivered" : "is processing"}. Ref: ${r.reference}`);
      setAmount("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment failed.");
      reloadPrices();
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: "Buy airtime" }} />
      <ScrollView contentContainerStyle={{ padding: 18, gap: 16 }} keyboardShouldPersistTaps="handled">
        <ServiceHero id="airtime" />
        <Card style={{ gap: 16 }}>
          <Field label="Network">
            <NetworkChips options={options} loading={loading} selected={net?.network ?? ""} onSelect={setNet} />
            {netError ? <Text style={{ color: theme.danger, fontSize: 12.5 }}>{netError}</Text> : null}
          </Field>
          <Field label="Phone number">
            <Input value={phone} onChangeText={(v) => setPhone(v.replace(/\D/g, "").slice(0, 11))} placeholder="08012345678" keyboardType="number-pad" maxLength={11} />
          </Field>
          <Field label="Amount (NGN)">
            <Input value={amount} onChangeText={(v) => setAmount(v.replace(/\D/g, ""))} placeholder="e.g. 500" keyboardType="number-pad" />
          </Field>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {PRESETS.map((p) => (
              <Chip key={p} grow label={formatNaira(Number(p))} on={amount === p} onPress={() => setAmount(p)} />
            ))}
          </View>
          <Fee amount={Number(amount) || 0} total={total} />
          {error ? <Text style={{ color: theme.danger, fontSize: 13 }}>{error}</Text> : null}
          {done ? (
            <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
              <Ionicons name="checkmark-circle" size={18} color={theme.success} />
              <Text style={{ flex: 1, color: theme.success, fontSize: 13 }}>{done}</Text>
            </View>
          ) : null}
          <Button label={amount ? `Pay ${formatNaira(total)}` : "Buy airtime"} onPress={submit} loading={busy} />
        </Card>
      </ScrollView>
    </>
  );
}
