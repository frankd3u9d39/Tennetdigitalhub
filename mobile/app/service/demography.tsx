import { useState } from "react";
import { Stack } from "expo-router";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { api } from "@/lib/api";
import { formatNaira } from "@/lib/format";
import { theme } from "@/lib/theme";
import { Button, Card, Field, Input } from "@/components/ui";
import { Consent, Detail } from "./lookup";

const PRICE = 400;

export default function Demography() {
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [gender, setGender] = useState<"male" | "female" | "">("");
  const [dob, setDob] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [result, setResult] = useState<any>(null);

  const submit = async () => {
    setError("");
    setResult(null);
    if (!firstname.trim() || !lastname.trim() || !gender) { setError("Enter first name, surname and gender."); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) { setError("Date of birth must be YYYY-MM-DD."); return; }
    if (!consent) { setError("Confirm the person has given consent."); return; }
    setBusy(true);
    try {
      setResult(await api("/api/verify/retrieval", {
        method: "POST",
        body: { type: "nin_demography", demographics: { firstname: firstname.trim(), lastname: lastname.trim(), gender, dob }, consent: true },
      }));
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
      <Stack.Screen options={{ title: "NIN demography search" }} />
      <ScrollView contentContainerStyle={{ padding: 18, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Card style={{ gap: 14 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ fontSize: 12, color: theme.inkFaint }}>COST</Text>
            <Text style={{ fontSize: 14, color: theme.ink, fontWeight: "600" }}>{formatNaira(PRICE)}</Text>
          </View>
          <Field label="First name"><Input value={firstname} onChangeText={setFirstname} placeholder="e.g. JOHN" autoCapitalize="characters" /></Field>
          <Field label="Surname"><Input value={lastname} onChangeText={setLastname} placeholder="e.g. ADEBAYO" autoCapitalize="characters" /></Field>
          <Field label="Gender">
            <View style={{ flexDirection: "row", gap: 10 }}>
              {(["male", "female"] as const).map((g) => (
                <Pressable key={g} onPress={() => setGender(g)} style={{ flex: 1, height: 46, borderRadius: 12, borderWidth: 1, borderColor: gender === g ? theme.accent : theme.border, backgroundColor: gender === g ? theme.accentSoft : theme.surfaceRaised, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ color: gender === g ? theme.accent : theme.inkMuted, fontWeight: "600", textTransform: "capitalize" }}>{g}</Text>
                </Pressable>
              ))}
            </View>
          </Field>
          <Field label="Date of birth (YYYY-MM-DD)"><Input value={dob} onChangeText={(v) => setDob(v.replace(/[^\d-]/g, "").slice(0, 10))} placeholder="1990-05-15" keyboardType="numbers-and-punctuation" /></Field>
          <Consent type="NIN" on={consent} toggle={() => setConsent((c) => !c)} />
          {error ? <Text style={{ color: theme.danger, fontSize: 13 }}>{error}</Text> : null}
          <Button label={`Search for ${formatNaira(PRICE)}`} onPress={submit} loading={busy} />
          <Text style={{ fontSize: 11.5, color: theme.inkFaint }}>If no record is found, you are not charged.</Text>
        </Card>

        {result?.data ? (
          <Card style={{ gap: 14, borderColor: theme.accent }}>
            <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
              {photo ? <Image source={{ uri: photo.startsWith("data:") ? photo : `data:image/jpeg;base64,${photo}` }} style={{ width: 70, height: 70, borderRadius: 10, backgroundColor: theme.surfaceRaised }} /> : null}
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11, color: theme.success, fontWeight: "700" }}>MATCH FOUND</Text>
                <Text style={{ fontSize: 17, fontWeight: "700", color: theme.ink }}>{name || "—"}</Text>
              </View>
            </View>
            <View style={{ height: 1, backgroundColor: theme.border }} />
            <Detail label="NIN" value={String(d.nin || "—")} />
            <Detail label="Phone" value={String(d.telephoneno || d.phone || "—")} />
            <Detail label="Date of birth" value={String(d.birthdate || d.dob || dob)} />
            <Detail label="Reference" value={String(result.reference || "—")} />
          </Card>
        ) : null}
      </ScrollView>
    </>
  );
}
