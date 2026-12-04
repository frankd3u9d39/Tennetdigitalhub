import { useState } from "react";
import { Stack } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { api } from "@/lib/api";
import { formatNaira } from "@/lib/format";
import { theme } from "@/lib/theme";
import { Button, Card, Field, Input } from "@/components/ui";
import { NetworkChips, useNetworks, type NetworkOption } from "@/components/bills";

interface Plan { code: string; name: string; priceNaira: number }

export default function Cable() {
  const { options, loading, error: netError } = useNetworks("cable");
  const [net, setNet] = useState<NetworkOption | null>(null);
  const [card, setCard] = useState("");
  const [phone, setPhone] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [customer, setCustomer] = useState("");
  const [plans, setPlans] = useState<Plan[]>([]);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const validate = async () => {
    setError(""); setCustomer(""); setPlans([]); setPlan(null); setDone("");
    if (!net) { setError("Choose a TV provider."); return; }
    if (card.length < 6) { setError("Enter a valid smartcard number."); return; }
    if (!/^0\d{10}$/.test(phone)) { setError("Enter a valid 11-digit phone number."); return; }
    setVerifying(true);
    try {
      const r = await api<{ valid: boolean; name?: string; plans?: Plan[] }>("/api/bills/validate", {
        method: "POST",
        body: { kind: "cable", network: net.network, customerId: card, phone, provider: net.provider },
      });
      if (r.valid && r.name) { setCustomer(r.name); setPlans(r.plans ?? []); }
      else setError("Smartcard not found. Check the number and provider.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't verify the smartcard.");
    } finally {
      setVerifying(false);
    }
  };

  const submit = async () => {
    setError(""); setDone("");
    if (!net || !customer || !plan) { setError("Verify the smartcard and pick a package."); return; }
    setBusy(true);
    try {
      const r = await api<{ reference: string; status: string }>("/api/bills/pay", {
        method: "POST",
        body: { kind: "cable", network: net.network, customerId: card, phone, planCode: plan.code, provider: net.provider },
      });
      setDone(`${plan.name} for ${customer} ${r.status === "successful" ? "was activated" : "is processing"}. Ref: ${r.reference}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: "Pay cable TV" }} />
      <ScrollView contentContainerStyle={{ padding: 18, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Card style={{ gap: 16 }}>
          <Field label="TV provider">
            <NetworkChips options={options} loading={loading} selected={net?.network ?? ""} onSelect={(o) => { setNet(o); setCustomer(""); setPlans([]); setPlan(null); }} />
            {netError ? <Text style={{ color: theme.danger, fontSize: 12.5 }}>{netError}</Text> : null}
          </Field>
          <Field label="Smartcard number">
            <Input value={card} onChangeText={(v) => { setCard(v.replace(/\D/g, "")); setCustomer(""); }} placeholder="Smartcard / IUC number" keyboardType="number-pad" />
          </Field>
          <Field label="Phone number">
            <Input value={phone} onChangeText={(v) => setPhone(v.replace(/\D/g, "").slice(0, 11))} placeholder="08012345678" keyboardType="number-pad" maxLength={11} />
          </Field>
          {customer ? <Text style={{ color: theme.success, fontSize: 13, fontWeight: "600" }}>✓ {customer}</Text> : null}
          {!customer ? <Button label="Verify smartcard" variant="secondary" onPress={validate} loading={verifying} /> : null}

          {customer ? (
            <Field label="Package">
              {plans.length === 0 ? (
                <Text style={{ color: theme.inkFaint, fontSize: 12.5 }}>No packages returned for this card.</Text>
              ) : (
                <View style={{ gap: 8 }}>
                  {plans.map((p) => {
                    const on = plan?.code === p.code;
                    return (
                      <Pressable key={p.code} onPress={() => setPlan(p)} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 12, borderRadius: 12, borderWidth: 1, borderColor: on ? theme.accent : theme.border, backgroundColor: on ? theme.accentSoft : theme.surfaceRaised }}>
                        <Text style={{ color: theme.ink, fontSize: 13.5, flex: 1 }}>{p.name}</Text>
                        <Text style={{ color: theme.accent, fontSize: 13.5, fontWeight: "700" }}>{formatNaira(p.priceNaira)}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </Field>
          ) : null}

          {error ? <Text style={{ color: theme.danger, fontSize: 13 }}>{error}</Text> : null}
          {done ? (
            <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
              <Ionicons name="checkmark-circle" size={18} color={theme.success} />
              <Text style={{ flex: 1, color: theme.success, fontSize: 13 }}>{done}</Text>
            </View>
          ) : null}
          {customer ? <Button label={plan ? `Pay ${formatNaira(plan.priceNaira)}` : "Pay"} onPress={submit} loading={busy} disabled={!plan} /> : null}
        </Card>
      </ScrollView>
    </>
  );
}
