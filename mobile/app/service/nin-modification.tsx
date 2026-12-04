import { useState } from "react";
import { Stack } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { api } from "@/lib/api";
import { theme } from "@/lib/theme";
import { Button, Card, Field, Input } from "@/components/ui";
import { Consent } from "./lookup";

type SType = "nin_name_modification" | "nin_phone_modification" | "nin_address_modification" | "nin_validation";

const TYPES: { key: SType; label: string }[] = [
  { key: "nin_name_modification", label: "Name correction" },
  { key: "nin_phone_modification", label: "Phone update" },
  { key: "nin_address_modification", label: "Address update" },
  { key: "nin_validation", label: "NIN validation" },
];

export default function NinModification() {
  const [type, setType] = useState<SType>("nin_name_modification");
  const [nin, setNin] = useState("");
  const [f, setF] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const set = (k: string) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  const submit = async () => {
    setError("");
    setDone("");
    if (!/^\d{11}$/.test(nin)) { setError("Enter a valid 11-digit NIN."); return; }
    if (!consent) { setError("Confirm the person has given consent."); return; }
    const body: Record<string, unknown> = { service_type: type, nin, consent: true };
    if (type === "nin_name_modification") {
      Object.assign(body, { surname: f.surname, firstname: f.firstname, middlename: f.middlename, new_surname: f.new_surname, new_firstname: f.new_firstname, new_middlename: f.new_middlename });
    } else if (type === "nin_phone_modification") {
      body.new_phone_number = f.new_phone_number;
    } else if (type === "nin_address_modification") {
      body.new_address = f.new_address;
    } else {
      Object.assign(body, { surname: f.surname, firstname: f.firstname, date_of_birth: f.date_of_birth });
    }
    setBusy(true);
    try {
      const r = await api<{ reference?: string; reference_id?: string }>("/api/verify/nin-modification", { method: "POST", body });
      setDone(`Request submitted. Reference: ${r.reference || r.reference_id || "—"}. Track it under this service's status.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Submission failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: "NIN modification" }} />
      <ScrollView contentContainerStyle={{ padding: 18, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Card style={{ gap: 14 }}>
          <Field label="Service">
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {TYPES.map((t) => {
                const on = type === t.key;
                return (
                  <Pressable key={t.key} onPress={() => { setType(t.key); setDone(""); }} style={{ paddingVertical: 9, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: on ? theme.accent : theme.border, backgroundColor: on ? theme.accentSoft : theme.surfaceRaised }}>
                    <Text style={{ color: on ? theme.accent : theme.ink, fontSize: 13, fontWeight: "600" }}>{t.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Field>

          <Field label="NIN"><Input value={nin} onChangeText={(v) => setNin(v.replace(/\D/g, "").slice(0, 11))} placeholder="11-digit NIN" keyboardType="number-pad" maxLength={11} /></Field>

          {type === "nin_name_modification" ? (
            <>
              <Text style={{ fontSize: 12, color: theme.inkFaint, textTransform: "uppercase" }}>Current name</Text>
              <Field label="Surname"><Input value={f.surname ?? ""} onChangeText={set("surname")} autoCapitalize="characters" /></Field>
              <Field label="First name"><Input value={f.firstname ?? ""} onChangeText={set("firstname")} autoCapitalize="characters" /></Field>
              <Field label="Middle name (optional)"><Input value={f.middlename ?? ""} onChangeText={set("middlename")} autoCapitalize="characters" /></Field>
              <Text style={{ fontSize: 12, color: theme.inkFaint, textTransform: "uppercase" }}>New name</Text>
              <Field label="New surname"><Input value={f.new_surname ?? ""} onChangeText={set("new_surname")} autoCapitalize="characters" /></Field>
              <Field label="New first name"><Input value={f.new_firstname ?? ""} onChangeText={set("new_firstname")} autoCapitalize="characters" /></Field>
              <Field label="New middle name (optional)"><Input value={f.new_middlename ?? ""} onChangeText={set("new_middlename")} autoCapitalize="characters" /></Field>
            </>
          ) : type === "nin_phone_modification" ? (
            <Field label="New phone number"><Input value={f.new_phone_number ?? ""} onChangeText={(v) => set("new_phone_number")(v.replace(/\D/g, "").slice(0, 11))} placeholder="08012345678" keyboardType="number-pad" maxLength={11} /></Field>
          ) : type === "nin_address_modification" ? (
            <Field label="New address"><Input value={f.new_address ?? ""} onChangeText={set("new_address")} placeholder="Full new address" /></Field>
          ) : (
            <>
              <Field label="Surname"><Input value={f.surname ?? ""} onChangeText={set("surname")} autoCapitalize="characters" /></Field>
              <Field label="First name"><Input value={f.firstname ?? ""} onChangeText={set("firstname")} autoCapitalize="characters" /></Field>
              <Field label="Date of birth (YYYY-MM-DD)"><Input value={f.date_of_birth ?? ""} onChangeText={(v) => set("date_of_birth")(v.replace(/[^\d-]/g, "").slice(0, 10))} placeholder="1990-05-15" /></Field>
            </>
          )}

          <Consent type="NIN" on={consent} toggle={() => setConsent((c) => !c)} />
          {error ? <Text style={{ color: theme.danger, fontSize: 13 }}>{error}</Text> : null}
          {done ? (
            <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
              <Ionicons name="checkmark-circle" size={18} color={theme.success} />
              <Text style={{ flex: 1, color: theme.success, fontSize: 13 }}>{done}</Text>
            </View>
          ) : null}
          <Button label="Submit request" onPress={submit} loading={busy} />
          <Text style={{ fontSize: 11.5, color: theme.inkFaint }}>Modification orders are reviewed by NIMC and can take time. You can track the status with the reference.</Text>
        </Card>
      </ScrollView>
    </>
  );
}
