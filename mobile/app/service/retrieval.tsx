import { useState } from "react";
import { Stack, useLocalSearchParams } from "expo-router";
import { Image, ScrollView, Text, View } from "react-native";
import { api } from "@/lib/api";
import { formatNaira } from "@/lib/format";
import { theme } from "@/lib/theme";
import { Button, Card, Field, Input } from "@/components/ui";
import { Consent, Detail } from "./lookup";

type RType = "nin_phone" | "bvn_phone" | "nin_tracking";

const CFG: Record<RType, { title: string; price: number; label: string; placeholder: string; tracking?: boolean }> = {
  nin_phone: { title: "NIN phone search", price: 350, label: "Registered phone number", placeholder: "08012345678" },
  bvn_phone: { title: "BVN phone search", price: 300, label: "Registered phone number", placeholder: "08012345678" },
  nin_tracking: { title: "NIN by tracking ID", price: 350, label: "NIN tracking ID", placeholder: "e.g. 7Y0OG2ZO003KUPG", tracking: true },
};

export default function Retrieval() {
  const { type: raw } = useLocalSearchParams<{ type: string }>();
  const type: RType = raw === "bvn_phone" ? "bvn_phone" : raw === "nin_tracking" ? "nin_tracking" : "nin_phone";
  const cfg = CFG[type];
  const idKind = type === "bvn_phone" ? "BVN" : "NIN";

  const [query, setQuery] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [result, setResult] = useState<any>(null);

  const submit = async () => {
    setError("");
    setResult(null);
    const clean = cfg.tracking ? query.trim() : query.replace(/\D/g, "");
    if (cfg.tracking ? clean.length < 6 : !/^0\d{10}$/.test(clean)) {
      setError(cfg.tracking ? "Enter a valid tracking ID." : "Enter a valid 11-digit phone number starting with 0.");
      return;
    }
    if (!consent) { setError("Confirm the person has given consent."); return; }
    setBusy(true);
    try {
      setResult(await api("/api/verify/retrieval", { method: "POST", body: { type, query: clean, consent: true } }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Search failed.");
    } finally {
      setBusy(false);
    }
  };

  const d = result?.data ?? {};
  const name = [d.firstname, d.middlename, d.surname || d.lastname].filter(Boolean).join(" ");
  const photo: string | undefined = d.photo;

  return (
    <>
      <Stack.Screen options={{ title: cfg.title }} />
      <ScrollView contentContainerStyle={{ padding: 18, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Card style={{ gap: 16 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ fontSize: 12, color: theme.inkFaint }}>COST</Text>
            <Text style={{ fontSize: 14, color: theme.ink, fontWeight: "600" }}>{formatNaira(cfg.price)}</Text>
          </View>
          <Field label={cfg.label}>
            <Input
              value={query}
              onChangeText={(v) => setQuery(cfg.tracking ? v.toUpperCase().slice(0, 24) : v.replace(/\D/g, "").slice(0, 11))}
              placeholder={cfg.placeholder}
              keyboardType={cfg.tracking ? "default" : "number-pad"}
              autoCapitalize="characters"
            />
          </Field>
          <Consent type={idKind} on={consent} toggle={() => setConsent((c) => !c)} />
          {error ? <Text style={{ color: theme.danger, fontSize: 13 }}>{error}</Text> : null}
          <Button label={`Search for ${formatNaira(cfg.price)}`} onPress={submit} loading={busy} />
          <Text style={{ fontSize: 11.5, color: theme.inkFaint }}>If no record is found, you are not charged.</Text>
        </Card>

        {result?.data ? (
          <Card style={{ gap: 14, borderColor: theme.accent }}>
            <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
              {photo ? (
                <Image source={{ uri: photo.startsWith("data:") ? photo : `data:image/jpeg;base64,${photo}` }} style={{ width: 70, height: 70, borderRadius: 10, backgroundColor: theme.surfaceRaised }} />
              ) : null}
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11, color: theme.success, fontWeight: "700" }}>MATCH FOUND</Text>
                <Text style={{ fontSize: 17, fontWeight: "700", color: theme.ink }}>{name || "—"}</Text>
              </View>
            </View>
            <View style={{ height: 1, backgroundColor: theme.border }} />
            <Detail label={idKind} value={String(d.nin || d.bvn || "—")} />
            <Detail label="Phone" value={String(d.telephoneno || d.phone || "—")} />
            <Detail label="Date of birth" value={String(d.birthdate || d.dob || "—")} />
            <Detail label="Gender" value={String(d.gender || "—")} />
            <Detail label="Reference" value={String(result.reference || "—")} />
            <Text style={{ fontSize: 11.5, color: theme.inkFaint }}>This is personal data. Don&apos;t share it beyond what the person agreed to.</Text>
          </Card>
        ) : null}
      </ScrollView>
    </>
  );
}
