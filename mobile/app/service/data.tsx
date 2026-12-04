import { useEffect, useState } from "react";
import { Stack } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { api } from "@/lib/api";
import { formatNaira } from "@/lib/format";
import { theme } from "@/lib/theme";
import { Button, Card, Field, Input } from "@/components/ui";
import { NetworkChips, useNetworks, type NetworkOption } from "@/components/bills";

interface Plan { code: string; name: string; priceNaira: number }

export default function Data() {
  const { options, loading, error: netError } = useNetworks("data");
  const [net, setNet] = useState<NetworkOption | null>(null);
  const [variant, setVariant] = useState<string>("");
  const [plans, setPlans] = useState<Plan[]>([]);
  const [plansLoading, setPlansLoading] = useState(false);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const variants = net?.variants ?? [];

  // Fetch plans when network + variant are chosen.
  useEffect(() => {
    setPlans([]);
    setPlan(null);
    if (!net) return;
    if (variants.length > 0 && !variant) return;
    let active = true;
    setPlansLoading(true);
    const qs = `provider=${encodeURIComponent(net.provider)}&network=${encodeURIComponent(net.network)}${variant ? `&variant=${encodeURIComponent(variant)}` : ""}`;
    api<{ plans: Plan[] }>(`/api/bills/plans?${qs}`)
      .then((r) => { if (active) setPlans(r.plans); })
      .catch((e) => { if (active) setError(e instanceof Error ? e.message : "Couldn't load plans."); })
      .finally(() => { if (active) setPlansLoading(false); });
    return () => { active = false; };
  }, [net, variant]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async () => {
    setError("");
    setDone("");
    if (!net || !plan) { setError("Choose a network and a data plan."); return; }
    if (!/^0\d{10}$/.test(phone)) { setError("Enter a valid 11-digit phone number."); return; }
    setBusy(true);
    try {
      const r = await api<{ reference: string; status: string }>("/api/bills/pay", {
        method: "POST",
        body: { kind: "data", network: net.network, variant: variant || undefined, provider: net.provider, planCode: plan.code, customerId: phone },
      });
      setDone(`${plan.name} to ${phone} ${r.status === "successful" ? "was delivered" : "is processing"}. Ref: ${r.reference}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: "Buy data" }} />
      <ScrollView contentContainerStyle={{ padding: 18, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Card style={{ gap: 16 }}>
          <Field label="Network">
            <NetworkChips options={options} loading={loading} selected={net?.network ?? ""} onSelect={(o) => { setNet(o); setVariant(""); }} />
            {netError ? <Text style={{ color: theme.danger, fontSize: 12.5 }}>{netError}</Text> : null}
          </Field>

          {variants.length > 0 ? (
            <Field label="Type">
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {variants.map((v) => {
                  const on = variant === v.code;
                  return (
                    <Pressable key={v.code} onPress={() => setVariant(v.code)} style={{ paddingVertical: 9, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: on ? theme.accent : theme.border, backgroundColor: on ? theme.accentSoft : theme.surfaceRaised }}>
                      <Text style={{ color: on ? theme.accent : theme.ink, fontSize: 13.5, fontWeight: "600" }}>{v.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </Field>
          ) : null}

          {net ? (
            <Field label="Plan">
              {plansLoading ? (
                <ActivityIndicator color={theme.accent} style={{ alignSelf: "flex-start" }} />
              ) : plans.length === 0 ? (
                <Text style={{ color: theme.inkFaint, fontSize: 12.5 }}>{variants.length > 0 && !variant ? "Pick a type to see plans." : "No plans available."}</Text>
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

          <Field label="Phone number">
            <Input value={phone} onChangeText={(v) => setPhone(v.replace(/\D/g, "").slice(0, 11))} placeholder="08012345678" keyboardType="number-pad" maxLength={11} />
          </Field>

          {error ? <Text style={{ color: theme.danger, fontSize: 13 }}>{error}</Text> : null}
          {done ? (
            <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
              <Ionicons name="checkmark-circle" size={18} color={theme.success} />
              <Text style={{ flex: 1, color: theme.success, fontSize: 13 }}>{done}</Text>
            </View>
          ) : null}
          <Button label={plan ? `Buy ${formatNaira(plan.priceNaira)}` : "Buy data"} onPress={submit} loading={busy} disabled={!plan} />
        </Card>
      </ScrollView>
    </>
  );
}
