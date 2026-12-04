import { useState } from "react";
import { Stack } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { api } from "@/lib/api";
import { formatNaira } from "@/lib/format";
import { theme } from "@/lib/theme";
import { Button, Card, Field } from "@/components/ui";

const EXAMS = [
  { id: 1, name: "WAEC Result Checker PIN", price: 3900 },
  { id: 2, name: "NECO Result Token", price: 1500 },
  { id: 3, name: "NABTEB Scratch Card", price: 1500 },
];

export default function Exam() {
  const [provider, setProvider] = useState<number | null>(null);
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ pin?: string; reference: string } | null>(null);

  const sel = EXAMS.find((e) => e.id === provider);
  const total = sel ? sel.price * qty : 0;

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
        <Card style={{ gap: 16 }}>
          <Field label="Exam PIN">
            <View style={{ gap: 8 }}>
              {EXAMS.map((e) => {
                const on = provider === e.id;
                return (
                  <Pressable key={e.id} onPress={() => setProvider(e.id)} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 14, borderRadius: 12, borderWidth: 1, borderColor: on ? theme.accent : theme.border, backgroundColor: on ? theme.accentSoft : theme.surfaceRaised }}>
                    <Text style={{ color: theme.ink, fontSize: 14, flex: 1 }}>{e.name}</Text>
                    <Text style={{ color: theme.accent, fontSize: 13.5, fontWeight: "700" }}>{formatNaira(e.price)}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Field>

          <Field label="Quantity">
            <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
              <Pressable onPress={() => setQty((q) => Math.max(1, q - 1))} style={stepBtn}><Ionicons name="remove" size={18} color={theme.ink} /></Pressable>
              <Text style={{ fontSize: 18, fontWeight: "700", color: theme.ink, minWidth: 28, textAlign: "center" }}>{qty}</Text>
              <Pressable onPress={() => setQty((q) => Math.min(10, q + 1))} style={stepBtn}><Ionicons name="add" size={18} color={theme.ink} /></Pressable>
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
          <Text style={{ fontSize: 11.5, color: theme.inkFaint }}>If the PIN can&apos;t be issued, your wallet is refunded.</Text>
        </Card>

        {result ? (
          <Card style={{ gap: 8, borderColor: theme.accent }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Ionicons name="checkmark-circle" size={18} color={theme.success} />
              <Text style={{ color: theme.ink, fontSize: 14, fontWeight: "600" }}>Purchase successful</Text>
            </View>
            {result.pin ? (
              <View style={{ backgroundColor: theme.surfaceRaised, borderRadius: 10, padding: 12 }}>
                <Text style={{ color: theme.inkFaint, fontSize: 11.5 }}>PIN</Text>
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

const stepBtn = { width: 42, height: 42, borderRadius: 10, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surfaceRaised, alignItems: "center" as const, justifyContent: "center" as const };
