import { useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { api, type IdentityResult } from "@/lib/api";
import { formatNaira } from "@/lib/format";
import { theme } from "@/lib/theme";
import { Button, Card, Field, Input } from "@/components/ui";

const PRICE: Record<"nin" | "bvn", number> = { nin: 250, bvn: 250 };

export default function Verify() {
  const [type, setType] = useState<"nin" | "bvn">("nin");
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
      const r = await api<IdentityResult>("/api/verify/lookup", {
        method: "POST",
        body: { type, number, consent: true, expectedPrice: PRICE[type] },
      });
      setResult(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Verification failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.canvas }} edges={["top"]}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Text style={{ fontSize: 22, fontWeight: "700", color: theme.ink }}>Verify identity</Text>

        <View style={{ flexDirection: "row", backgroundColor: theme.surface, borderRadius: theme.radius, borderWidth: 1, borderColor: theme.border, padding: 4 }}>
          {(["nin", "bvn"] as const).map((t) => (
            <Pressable key={t} onPress={() => { setType(t); setResult(null); setError(""); }} style={{ flex: 1, paddingVertical: 10, borderRadius: theme.radius - 4, alignItems: "center", backgroundColor: type === t ? theme.accent : "transparent" }}>
              <Text style={{ fontWeight: "600", fontSize: 14, color: type === t ? theme.accentInk : theme.inkMuted }}>{t.toUpperCase()}</Text>
            </Pressable>
          ))}
        </View>

        <Card style={{ gap: 16 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ fontSize: 12, color: theme.inkFaint }}>COST</Text>
            <Text style={{ fontSize: 14, color: theme.ink, fontWeight: "600" }}>{formatNaira(PRICE[type])}</Text>
          </View>
          <Field label={`${type.toUpperCase()} number`}>
            <Input value={number} onChangeText={(v) => setNumber(v.replace(/\D/g, "").slice(0, 11))} placeholder="11-digit number" keyboardType="number-pad" maxLength={11} />
          </Field>
          <Pressable onPress={() => setConsent((c) => !c)} style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
            <View style={{ width: 20, height: 20, borderRadius: 5, borderWidth: 1.5, borderColor: consent ? theme.accent : theme.border, backgroundColor: consent ? theme.accent : "transparent", alignItems: "center", justifyContent: "center", marginTop: 1 }}>
              {consent ? <Text style={{ color: theme.accentInk, fontSize: 13, fontWeight: "700" }}>✓</Text> : null}
            </View>
            <Text style={{ flex: 1, fontSize: 12.5, color: theme.inkMuted }}>
              I confirm the person has given consent for me to verify their {type.toUpperCase()}, and I'll use the result only for this purpose.
            </Text>
          </Pressable>
          {error ? <Text style={{ color: theme.danger, fontSize: 13 }}>{error}</Text> : null}
          <Button label={`Verify for ${formatNaira(PRICE[type])}`} onPress={submit} loading={busy} />
          <Text style={{ fontSize: 11.5, color: theme.inkFaint }}>If no record is found or the check can't complete, you are not charged.</Text>
        </Card>

        {result ? (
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
            <Text style={{ fontSize: 11.5, color: theme.inkFaint }}>This is personal data. Don't share it beyond what the person agreed to.</Text>
          </Card>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
      <Text style={{ fontSize: 12.5, color: theme.inkFaint }}>{label}</Text>
      <Text style={{ fontSize: 13.5, color: theme.ink, fontWeight: "500", flexShrink: 1, textAlign: "right" }}>{value}</Text>
    </View>
  );
}
