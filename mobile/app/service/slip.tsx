import { useState } from "react";
import { Stack, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import * as WebBrowser from "expo-web-browser";
import { Ionicons } from "@expo/vector-icons";
import { api } from "@/lib/api";
import { formatNaira } from "@/lib/format";
import { theme } from "@/lib/theme";
import { Button, Card, Field, Input } from "@/components/ui";
import { Consent } from "./lookup";

const TIERS: { key: "standard" | "premium"; label: string; price: number }[] = [
  { key: "standard", label: "Standard", price: 300 },
  { key: "premium", label: "Premium", price: 350 },
];

export default function Slip() {
  const { type: raw } = useLocalSearchParams<{ type: string }>();
  const type: "nin" | "bvn" = raw === "bvn" ? "bvn" : "nin";

  const [number, setNumber] = useState("");
  const [tier, setTier] = useState<"standard" | "premium">("standard");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ url?: string } | null>(null);

  const price = TIERS.find((t) => t.key === tier)!.price;

  const submit = async () => {
    setError("");
    setDone(null);
    if (!/^\d{11}$/.test(number)) { setError(`Enter a valid 11-digit ${type.toUpperCase()}.`); return; }
    if (!consent) { setError("Confirm the person has given consent."); return; }
    setBusy(true);
    try {
      const r = await api<{ pdfUrl?: string; pdfBase64?: string }>("/api/verify/slip", {
        method: "POST",
        body: { type, number, consent: true, tier, expectedPrice: price },
      });
      if (r.pdfUrl) {
        setDone({ url: r.pdfUrl });
        await WebBrowser.openBrowserAsync(r.pdfUrl);
      } else {
        setDone({});
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not generate the slip.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: `${type.toUpperCase()} slip` }} />
      <ScrollView contentContainerStyle={{ padding: 18, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Card style={{ gap: 16 }}>
          <Field label={`${type.toUpperCase()} number`}>
            <Input value={number} onChangeText={(v) => setNumber(v.replace(/\D/g, "").slice(0, 11))} placeholder="11-digit number" keyboardType="number-pad" maxLength={11} />
          </Field>
          <Field label="Slip type">
            <View style={{ flexDirection: "row", gap: 10 }}>
              {TIERS.map((t) => (
                <Pressable key={t.key} onPress={() => setTier(t.key)} style={{ flex: 1, height: 52, borderRadius: 12, borderWidth: 1, borderColor: tier === t.key ? theme.accent : theme.border, backgroundColor: tier === t.key ? theme.accentSoft : theme.surfaceRaised, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ color: tier === t.key ? theme.accent : theme.ink, fontWeight: "600" }}>{t.label}</Text>
                  <Text style={{ color: theme.inkFaint, fontSize: 11.5 }}>{formatNaira(t.price)}</Text>
                </Pressable>
              ))}
            </View>
          </Field>
          <Consent type={type.toUpperCase()} on={consent} toggle={() => setConsent((c) => !c)} />
          {error ? <Text style={{ color: theme.danger, fontSize: 13 }}>{error}</Text> : null}
          <Button label={`Get ${tier} slip · ${formatNaira(price)}`} onPress={submit} loading={busy} />
          <Text style={{ fontSize: 11.5, color: theme.inkFaint }}>Charged separately. If the slip can&apos;t be generated you are not charged.</Text>
        </Card>

        {done ? (
          <Card style={{ gap: 10, borderColor: theme.accent }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Ionicons name="checkmark-circle" size={18} color={theme.success} />
              <Text style={{ color: theme.ink, fontSize: 14, fontWeight: "600" }}>Slip ready ({formatNaira(price)})</Text>
            </View>
            {done.url ? (
              <>
                <Text style={{ color: theme.inkMuted, fontSize: 12.5 }}>It opened in your browser — save or print it from there.</Text>
                <Button label="Open slip again" variant="secondary" onPress={() => WebBrowser.openBrowserAsync(done.url!)} />
              </>
            ) : (
              <Text style={{ color: theme.inkMuted, fontSize: 12.5 }}>Your slip was generated.</Text>
            )}
          </Card>
        ) : null}
      </ScrollView>
    </>
  );
}
