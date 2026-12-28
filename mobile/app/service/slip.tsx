import { useState } from "react";
import { Stack, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import { savePdf } from "@/lib/pdf";
import * as WebBrowser from "expo-web-browser";
import { Ionicons } from "@expo/vector-icons";
import { api } from "@/lib/api";
import { formatNaira } from "@/lib/format";
import { usePrices, useReloadPrices } from "@/lib/prices";
import { theme } from "@/lib/theme";
import { Button, Card, Field, Input, ServiceHero, Chip, Text } from "@/components/ui";
import { Consent } from "./lookup";

const TIERS: { key: "standard" | "premium"; label: string }[] = [
  { key: "standard", label: "Standard" },
  { key: "premium", label: "Premium" },
];

export default function Slip() {
  const { type: raw } = useLocalSearchParams<{ type: string }>();
  const type: "nin" | "bvn" = raw === "bvn" ? "bvn" : "nin";

  const [number, setNumber] = useState("");
  const [tier, setTier] = useState<"standard" | "premium">("standard");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ url?: string; pdf?: { base64: string; filename: string }; cost: number } | null>(null);

  const prices = usePrices().slips[type];
  const price = prices[tier];
  const reloadPrices = useReloadPrices();

  const submit = async () => {
    setError("");
    setDone(null);
    if (!/^\d{11}$/.test(number)) { setError(`Enter a valid 11-digit ${type.toUpperCase()}.`); return; }
    if (!consent) { setError("Confirm the person has given consent."); return; }
    setBusy(true);
    try {
      const r = await api<{ pdfUrl?: string; pdfBase64?: string; filename: string; costNaira: number }>("/api/verify/slip", {
        method: "POST",
        body: { type, number, consent: true, tier, expectedPrice: price },
      });
      if (r.pdfUrl) {
        setDone({ url: r.pdfUrl, cost: r.costNaira });
        await WebBrowser.openBrowserAsync(r.pdfUrl);
      } else if (r.pdfBase64) {
        // Show the slip before trying to save it, so a failed save can be retried without paying again.
        const pdf = { base64: r.pdfBase64, filename: r.filename };
        setDone({ pdf, cost: r.costNaira });
        await savePdf(pdf.base64, pdf.filename);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not generate the slip.");
      reloadPrices();
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: `${type.toUpperCase()} slip` }} />
      <ScrollView contentContainerStyle={{ padding: 18, gap: 16 }} keyboardShouldPersistTaps="handled">
        <ServiceHero id={type === "bvn" ? "bvn-slip" : "nin-slip"} price={price} />
        <Card style={{ gap: 16 }}>
          <Field label={`${type.toUpperCase()} number`}>
            <Input value={number} onChangeText={(v) => setNumber(v.replace(/\D/g, "").slice(0, 11))} placeholder="11-digit number" keyboardType="number-pad" maxLength={11} />
          </Field>
          <Field label="Slip type">
            <View style={{ flexDirection: "row", gap: 10 }}>
              {TIERS.map((t) => (
                <Chip key={t.key} grow label={t.label} sub={formatNaira(prices[t.key])} on={tier === t.key} onPress={() => setTier(t.key)} />
              ))}
            </View>
          </Field>
          <Consent type={type.toUpperCase()} on={consent} toggle={() => setConsent((c) => !c)} />
          {error ? <Text style={{ color: theme.danger, fontSize: 13 }}>{error}</Text> : null}
          <Button label={`Get ${tier} slip · ${formatNaira(price)}`} onPress={submit} loading={busy} />
          <Text style={{ fontSize: 12.5, lineHeight: 18, color: theme.inkFaint }}>Charged separately. If the slip can&apos;t be generated you are not charged.</Text>
        </Card>

        {done ? (
          <Card style={{ gap: 10, borderWidth: 1.5, borderColor: theme.accent }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Ionicons name="checkmark-circle" size={18} color={theme.success} />
              <Text style={{ color: theme.ink, fontSize: 14, fontWeight: "600" }}>Slip ready ({formatNaira(done.cost)})</Text>
            </View>
            {done.url ? (
              <>
                <Text style={{ color: theme.inkMuted, fontSize: 12.5 }}>It opened in your browser — save or print it from there.</Text>
                <Button label="Open slip again" variant="secondary" onPress={() => WebBrowser.openBrowserAsync(done.url!)} />
              </>
            ) : done.pdf ? (
              <>
                <Text style={{ color: theme.inkMuted, fontSize: 12.5 }}>Save it now. We don&apos;t keep a copy.</Text>
                <Button
                  label="Save or share slip"
                  variant="secondary"
                  onPress={() => savePdf(done.pdf!.base64, done.pdf!.filename).catch(() => setError("Couldn't save the slip. Please try again."))}
                />
              </>
            ) : null}
          </Card>
        ) : null}
      </ScrollView>
    </>
  );
}
