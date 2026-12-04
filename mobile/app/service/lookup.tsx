import { useState } from "react";
import { Stack, useLocalSearchParams } from "expo-router";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { api, type IdentityResult } from "@/lib/api";
import { formatNaira } from "@/lib/format";
import { theme } from "@/lib/theme";
import { Button, Card, Field, Input } from "@/components/ui";

export default function Lookup() {
  const { type: raw } = useLocalSearchParams<{ type: string }>();
  const type: "nin" | "bvn" = raw === "bvn" ? "bvn" : "nin";
  const price = 250;

  const [number, setNumber] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<IdentityResult | null>(null);

  const submit = async () => {
    setError("");
    setResult(null);
    if (!/^\d{11}$/.test(number)) { setError(`Enter a valid 11-digit ${type.toUpperCase()}.`); return; }
    if (!consent) { setError("Confirm the person has given consent."); return; }
    setBusy(true);
    try {
      setResult(await api<IdentityResult>("/api/verify/lookup", { method: "POST", body: { type, number, consent: true, expectedPrice: price } }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Verification failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: `${type.toUpperCase()} verification` }} />
      <ScrollView contentContainerStyle={{ padding: 18, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Card style={{ gap: 16 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ fontSize: 12, color: theme.inkFaint }}>COST</Text>
            <Text style={{ fontSize: 14, color: theme.ink, fontWeight: "600" }}>{formatNaira(price)}</Text>
          </View>
          <Field label={`${type.toUpperCase()} number`}>
            <Input value={number} onChangeText={(v) => setNumber(v.replace(/\D/g, "").slice(0, 11))} placeholder="11-digit number" keyboardType="number-pad" maxLength={11} />
          </Field>
          <Consent type={type.toUpperCase()} on={consent} toggle={() => setConsent((c) => !c)} />
          {error ? <Text style={{ color: theme.danger, fontSize: 13 }}>{error}</Text> : null}
          <Button label={`Verify for ${formatNaira(price)}`} onPress={submit} loading={busy} />
          <Text style={{ fontSize: 11.5, color: theme.inkFaint }}>If no record is found or the check can&apos;t complete, you are not charged.</Text>
        </Card>

        {result ? <ResultCard result={result} /> : null}
      </ScrollView>
    </>
  );
}

export function Consent({ type, on, toggle }: { type: string; on: boolean; toggle: () => void }) {
  return (
    <Pressable onPress={toggle} style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
      <View style={{ width: 20, height: 20, borderRadius: 5, borderWidth: 1.5, borderColor: on ? theme.accent : theme.border, backgroundColor: on ? theme.accent : "transparent", alignItems: "center", justifyContent: "center", marginTop: 1 }}>
        {on ? <Text style={{ color: theme.accentInk, fontSize: 13, fontWeight: "700" }}>✓</Text> : null}
      </View>
      <Text style={{ flex: 1, fontSize: 12.5, color: theme.inkMuted }}>
        I confirm the person has given consent for me to verify their {type}, and I&apos;ll use the result only for this purpose.
      </Text>
    </Pressable>
  );
}

function ResultCard({ result }: { result: IdentityResult }) {
  return (
    <Card style={{ gap: 14, borderColor: theme.accent }}>
      <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
        {result.photo ? (
          <Image source={{ uri: result.photo.startsWith("data:") ? result.photo : `data:image/jpeg;base64,${result.photo}` }} style={{ width: 70, height: 70, borderRadius: 10, backgroundColor: theme.surfaceRaised }} />
        ) : null}
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 11, color: theme.success, fontWeight: "700" }}>MATCH FOUND</Text>
          <Text style={{ fontSize: 17, fontWeight: "700", color: theme.ink }}>{result.fullName}</Text>
          {result.gender ? <Text style={{ fontSize: 13, color: theme.inkMuted }}>{result.gender}</Text> : null}
        </View>
      </View>
      <View style={{ height: 1, backgroundColor: theme.border }} />
      <Detail label="Date of birth" value={result.dateOfBirth || "—"} />
      <Detail label="Phone" value={result.phone || "—"} />
      <Detail label={`${result.type.toUpperCase()} (masked)`} value={result.idNumber} />
      <Detail label="Reference" value={result.reference} />
      <Text style={{ fontSize: 11.5, color: theme.inkFaint }}>This is personal data. Don&apos;t share it beyond what the person agreed to.</Text>
    </Card>
  );
}

export function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
      <Text style={{ fontSize: 12.5, color: theme.inkFaint }}>{label}</Text>
      <Text style={{ fontSize: 13.5, color: theme.ink, fontWeight: "500", flexShrink: 1, textAlign: "right" }}>{value}</Text>
    </View>
  );
}
