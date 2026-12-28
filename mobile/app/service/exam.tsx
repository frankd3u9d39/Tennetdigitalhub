import { useState } from "react";
import { Stack } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { api } from "@/lib/api";
import { formatNaira } from "@/lib/format";
import { usePrices } from "@/lib/prices";
import { theme } from "@/lib/theme";
import { Button, Card, Field, ServiceHero, OptionRow, Text } from "@/components/ui";

const EXAMS: { id: 1 | 2 | 3; name: string }[] = [
  { id: 1, name: "WAEC Result Checker PIN" },
  { id: 2, name: "NECO Result Token" },
  { id: 3, name: "NABTEB Scratch Card" },
];

export default function Exam() {
  const [provider, setProvider] = useState<number | null>(null);
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ pin?: string; reference: string } | null>(null);

  const prices = usePrices().exam;
  const sel = EXAMS.find((e) => e.id === provider);
  const total = sel ? prices[sel.id] * qty : 0;

  const submit = async () => {
    setError("");
    setResult(null);
    if (!provider) { setError("Choose an exam PIN."); return; }
    setBusy(true);
    try {
      const r = await api<{ reference: string; pin?: string }>("/api/bills/exam", { method: "POST", body: { provider, quantity: qty } });
      setResult({ pin: r.pin, reference: r.reference });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Purchase failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: "Exam PINs" }} />
      <ScrollView contentContainerStyle={{ padding: 18, gap: 16 }}>
        <ServiceHero id="exam" />
        <Card style={{ gap: 16 }}>
          <Field label="Exam PIN">
            <View style={{ gap: 8 }}>
              {EXAMS.map((e) => {
                const on = provider === e.id;
                return (
                  <OptionRow key={e.id} label={e.name} price={prices[e.id]} on={on} onPress={() => setProvider(e.id)} />
                );
              })}
            </View>
          </Field>

          <Field label="Quantity">
            <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
              <Pressable onPress={() => setQty((q) => Math.max(1, q - 1))} accessibilityRole="button" accessibilityLabel="Fewer" style={stepBtn}><Ionicons name="remove" size={18} color={theme.ink} /></Pressable>
              <Text style={{ fontSize: 18, fontWeight: "700", color: theme.ink, minWidth: 28, textAlign: "center" }}>{qty}</Text>
              <Pressable onPress={() => setQty((q) => Math.min(10, q + 1))} accessibilityRole="button" accessibilityLabel="More" style={stepBtn}><Ionicons name="add" size={18} color={theme.ink} /></Pressable>
            </View>
          </Field>

          {sel ? (
            <View style={{ flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 12 }}>
              <Text style={{ color: theme.inkMuted, fontSize: 13.5 }}>Total</Text>
              <Text style={{ color: theme.ink, fontSize: 15, fontWeight: "700" }}>{formatNaira(total)}</Text>
            </View>
          ) : null}

          {error ? <Text style={{ color: theme.danger, fontSize: 13 }}>{error}</Text> : null}
          <Button label={sel ? `Buy for ${formatNaira(total)}` : "Buy exam PIN"} onPress={submit} loading={busy} disabled={!sel} />
          <Text style={{ fontSize: 12.5, lineHeight: 18, color: theme.inkFaint }}>If the PIN can&apos;t be issued, your wallet is refunded.</Text>
        </Card>

        {result ? (
          <Card style={{ gap: 8, borderWidth: 1.5, borderColor: theme.accent }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Ionicons name="checkmark-circle" size={18} color={theme.success} />
              <Text style={{ color: theme.ink, fontSize: 14, fontWeight: "600" }}>Purchase successful</Text>
            </View>
            {result.pin ? (
              <View style={{ backgroundColor: theme.surfaceRaised, borderRadius: 10, padding: 12 }}>
                <Text style={{ color: theme.inkFaint, fontSize: 12.5, lineHeight: 18 }}>PIN</Text>
                <Text selectable style={{ color: theme.ink, fontSize: 18, fontWeight: "700", letterSpacing: 1 }}>{result.pin}</Text>
              </View>
            ) : null}
            <Text style={{ color: theme.inkFaint, fontSize: 12 }}>Ref: {result.reference}. Also saved in your history.</Text>
          </Card>
        ) : null}
      </ScrollView>
    </>
  );
}

const stepBtn = { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface, alignItems: "center" as const, justifyContent: "center" as const };
