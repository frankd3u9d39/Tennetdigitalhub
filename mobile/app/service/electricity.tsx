import { useState } from "react";
import { Stack } from "expo-router";
import { ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { api } from "@/lib/api";
import { formatNaira } from "@/lib/format";
import { usePrices, useReloadPrices, withFee } from "@/lib/prices";
import { theme } from "@/lib/theme";
import { Button, Card, Field, Input, ServiceHero, Text } from "@/components/ui";
import { Fee, NetworkChips, useNetworks, type NetworkOption } from "@/components/bills";

export default function Electricity() {
  const { options, loading, error: netError } = useNetworks("electricity");
  const [net, setNet] = useState<NetworkOption | null>(null);
  const [meter, setMeter] = useState("");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [customer, setCustomer] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const markup = usePrices().markup.electricity;
  const reloadPrices = useReloadPrices();
  const total = withFee(Number(amount) || 0, markup);

  const validate = async () => {
    setError(""); setCustomer(""); setDone("");
    if (!net) { setError("Choose a disco."); return; }
    if (meter.length < 6) { setError("Enter a valid meter number."); return; }
    if (!/^0\d{10}$/.test(phone)) { setError("Enter a valid 11-digit phone number."); return; }
    setVerifying(true);
    try {
      const r = await api<{ valid: boolean; name?: string }>("/api/bills/validate", {
        method: "POST",
        body: { kind: "electricity", network: net.network, customerId: meter, phone, provider: net.provider },
      });
      if (r.valid && r.name) setCustomer(r.name);
      else setError("Meter not found. Check the number and disco.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't verify the meter.");
    } finally {
      setVerifying(false);
    }
  };

  const submit = async () => {
    setError(""); setDone("");
    if (!net || !customer) { setError("Verify the meter first."); return; }
    const n = Number(amount);
    if (!Number.isInteger(n) || n < 1000) { setError("Minimum electricity amount is ₦1,000."); return; }
    setBusy(true);
    try {
      const r = await api<{ reference: string; status: string }>("/api/bills/pay", {
        method: "POST",
        body: { kind: "electricity", network: net.network, customerId: meter, phone, amountNaira: n, provider: net.provider, expectedChargeNaira: total },
      });
      setDone(`${formatNaira(n)} to ${customer} ${r.status === "successful" ? "paid — check history for your token" : "is processing"}. Ref: ${r.reference}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment failed.");
      reloadPrices();
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: "Pay electricity" }} />
      <ScrollView contentContainerStyle={{ padding: 18, gap: 16 }} keyboardShouldPersistTaps="handled">
        <ServiceHero id="electricity" />
        <Card style={{ gap: 16 }}>
          <Field label="Disco">
            <NetworkChips options={options} loading={loading} selected={net?.network ?? ""} onSelect={(o) => { setNet(o); setCustomer(""); }} />
            {netError ? <Text style={{ color: theme.danger, fontSize: 12.5 }}>{netError}</Text> : null}
          </Field>
          <Field label="Meter number">
            <Input value={meter} onChangeText={(v) => { setMeter(v.replace(/\D/g, "")); setCustomer(""); }} placeholder="Meter number" keyboardType="number-pad" />
          </Field>
          <Field label="Phone number">
            <Input value={phone} onChangeText={(v) => setPhone(v.replace(/\D/g, "").slice(0, 11))} placeholder="08012345678" keyboardType="number-pad" maxLength={11} />
          </Field>
          {customer ? <Text style={{ color: theme.success, fontSize: 13, fontWeight: "600" }}>✓ {customer}</Text> : null}
          {!customer ? <Button label="Verify meter" variant="secondary" onPress={validate} loading={verifying} /> : null}

          {customer ? (
            <>
              <Field label="Amount (NGN)">
                <Input value={amount} onChangeText={(v) => setAmount(v.replace(/\D/g, ""))} placeholder="Minimum ₦1,000" keyboardType="number-pad" />
              </Field>
              <Fee amount={Number(amount) || 0} total={total} />
              <Button label={amount ? `Pay ${formatNaira(total)}` : "Pay"} onPress={submit} loading={busy} />
            </>
          ) : null}

          {error ? <Text style={{ color: theme.danger, fontSize: 13 }}>{error}</Text> : null}
          {done ? (
            <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
              <Ionicons name="checkmark-circle" size={18} color={theme.success} />
              <Text style={{ flex: 1, color: theme.success, fontSize: 13 }}>{done}</Text>
            </View>
          ) : null}
        </Card>
      </ScrollView>
    </>
  );
}
