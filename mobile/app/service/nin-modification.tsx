import { useState } from "react";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, View } from "react-native";
import { api } from "@/lib/api";
import { formatNaira } from "@/lib/format";
import { theme } from "@/lib/theme";
import { Button, Card, Chip, Field, Input, ServiceHero, Text } from "@/components/ui";
import { Consent } from "./lookup";

type SType = "nin_name_modification" | "nin_phone_modification" | "nin_address_modification" | "nin_validation";

// Prices match MODIFICATION_PRICING on the server, which is what actually gets charged.
const PRICE: Record<SType, number> = {
  nin_name_modification: 17500,
  nin_phone_modification: 17500,
  nin_address_modification: 17500,
  nin_validation: 6500,
};

const CHANGES: { key: SType; label: string }[] = [
  { key: "nin_name_modification", label: "Name" },
  { key: "nin_phone_modification", label: "Phone" },
  { key: "nin_address_modification", label: "Address" },
];

const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const isPhone = (v = "") => /^0\d{10}$/.test(v);

/** NIN corrections, and (with ?type=validation) the separate NIN validation service. */
export default function NinModification() {
  const { type: raw } = useLocalSearchParams<{ type?: string }>();
  const validating = raw === "validation";

  const [change, setChange] = useState<SType>("nin_name_modification");
  const [nin, setNin] = useState("");
  const [f, setF] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<{ message?: string; trackingRef: string } | null>(null);

  const type: SType = validating ? "nin_validation" : change;
  const price = PRICE[type];
  const set = (k: string) => (v: string) => setF((p) => ({ ...p, [k]: v }));
  const digits = (k: string) => (v: string) => set(k)(v.replace(/\D/g, "").slice(0, 11));
  const upper = (k: string) => (f[k] ?? "").trim().toUpperCase();

  /** What is missing, or an empty string when the form is ready. Orders are costly, so check everything first. */
  const problem = (): string => {
    if (!/^\d{11}$/.test(nin)) return "Enter a valid 11-digit NIN.";
    if (validating) {
      if (!isDate(f.date_of_birth ?? "")) return "Enter the date of birth as YYYY-MM-DD.";
    } else {
      if (!upper("surname") || !upper("firstname")) return "Enter the current surname and first name.";
      if (!isPhone(f.phone_number)) return "Enter the current phone number, 11 digits starting with 0.";
      if (type === "nin_name_modification" && (!upper("new_surname") || !upper("new_firstname"))) return "Enter the new surname and first name.";
      if (type === "nin_phone_modification" && !isPhone(f.new_phone_number)) return "Enter the new phone number, 11 digits starting with 0.";
      if (type === "nin_address_modification" && !f.new_address?.trim()) return "Enter the new address.";
    }
    return consent ? "" : "Confirm the person has given consent.";
  };

  const submit = async () => {
    const issue = problem();
    setError(issue);
    setOrder(null);
    if (issue) return;

    const body: Record<string, unknown> = { service_type: type, consent: true };
    if (validating) {
      Object.assign(body, { nin_digits: nin, date_of_birth: f.date_of_birth });
    } else {
      Object.assign(body, { nin, surname: upper("surname"), firstname: upper("firstname"), middlename: upper("middlename"), phone_number: f.phone_number });
      if (type === "nin_name_modification") Object.assign(body, { new_surname: upper("new_surname"), new_firstname: upper("new_firstname"), new_middlename: upper("new_middlename") });
      if (type === "nin_phone_modification") body.new_phone_number = f.new_phone_number;
      if (type === "nin_address_modification") body.new_address = f.new_address.trim();
    }

    setBusy(true);
    try {
      // `providerRef` is the one the status check understands; `reference` is only our wallet entry.
      const r = await api<{ reference: string; providerRef: string; message?: string }>("/api/verify/nin-modification", { method: "POST", body });
      setOrder({ message: r.message, trackingRef: r.providerRef });
      setConsent(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Submission failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: validating ? "NIN validation" : "NIN modification" }} />
      <ScrollView contentContainerStyle={{ padding: 18, gap: 16 }} keyboardShouldPersistTaps="handled">
        <ServiceHero id={validating ? "nin-validation" : "nin-modification"} price={price} />

        {order ? (
          <Card style={{ gap: 12, borderWidth: 1.5, borderColor: theme.accent }}>
            <Text style={{ fontSize: 17, fontWeight: "500", color: theme.success }}>Order submitted</Text>
            {order.message ? <Text style={{ fontSize: 13.5, lineHeight: 19, color: theme.inkMuted }}>{order.message}</Text> : null}
            <View style={{ backgroundColor: theme.surfaceRaised, borderRadius: theme.radius, padding: 14, gap: 3 }}>
              <Text style={{ fontSize: 12.5, color: theme.inkFaint }}>Tracking reference. Keep this safe.</Text>
              <Text selectable style={{ fontSize: 17, fontWeight: "600", color: theme.ink }}>{order.trackingRef}</Text>
            </View>
            <Button label="Track this order" variant="secondary" onPress={() => router.push({ pathname: "/service/nin-track", params: { ref: order.trackingRef } })} />
          </Card>
        ) : null}

        <Card style={{ gap: 14 }}>
          {validating ? null : (
            <Field label="What needs changing?">
              <View style={{ flexDirection: "row", gap: 8 }}>
                {CHANGES.map((c) => (
                  <Chip key={c.key} grow label={c.label} on={change === c.key} onPress={() => { setChange(c.key); setError(""); }} />
                ))}
              </View>
            </Field>
          )}

          <Field label="NIN"><Input value={nin} onChangeText={(v) => setNin(v.replace(/\D/g, "").slice(0, 11))} placeholder="11-digit NIN" keyboardType="number-pad" maxLength={11} /></Field>

          {validating ? (
            <Field label="Date of birth (YYYY-MM-DD)"><Input value={f.date_of_birth ?? ""} onChangeText={(v) => set("date_of_birth")(v.replace(/[^\d-]/g, "").slice(0, 10))} placeholder="1990-05-15" keyboardType="numbers-and-punctuation" /></Field>
          ) : (
            <>
              <Heading>Current details</Heading>
              <Field label="Surname"><Input value={f.surname ?? ""} onChangeText={set("surname")} autoCapitalize="characters" /></Field>
              <Field label="First name"><Input value={f.firstname ?? ""} onChangeText={set("firstname")} autoCapitalize="characters" /></Field>
              <Field label="Middle name (optional)"><Input value={f.middlename ?? ""} onChangeText={set("middlename")} autoCapitalize="characters" /></Field>
              <Field label="Phone number"><Input value={f.phone_number ?? ""} onChangeText={digits("phone_number")} placeholder="08012345678" keyboardType="number-pad" maxLength={11} /></Field>

              <Heading>New details</Heading>
              {type === "nin_name_modification" ? (
                <>
                  <Field label="New surname"><Input value={f.new_surname ?? ""} onChangeText={set("new_surname")} autoCapitalize="characters" /></Field>
                  <Field label="New first name"><Input value={f.new_firstname ?? ""} onChangeText={set("new_firstname")} autoCapitalize="characters" /></Field>
                  <Field label="New middle name (optional)"><Input value={f.new_middlename ?? ""} onChangeText={set("new_middlename")} autoCapitalize="characters" /></Field>
                </>
              ) : type === "nin_phone_modification" ? (
                <Field label="New phone number"><Input value={f.new_phone_number ?? ""} onChangeText={digits("new_phone_number")} placeholder="08012345678" keyboardType="number-pad" maxLength={11} /></Field>
              ) : (
                <Field label="New address"><Input value={f.new_address ?? ""} onChangeText={set("new_address")} placeholder="e.g. 15 Allen Avenue, Ikeja, Lagos" /></Field>
              )}
            </>
          )}

          <Consent type="NIN" on={consent} toggle={() => setConsent((c) => !c)} />
          {error ? <Text style={{ color: theme.danger, fontSize: 13.5, lineHeight: 19 }}>{error}</Text> : null}
          <Button label={`Submit for ${formatNaira(price)}`} onPress={submit} loading={busy} />
          <Text style={{ fontSize: 12.5, lineHeight: 18, color: theme.inkFaint }}>
            Usually processed within 24 to 48 hours. If the order can&apos;t be submitted, your wallet is refunded.
          </Text>
        </Card>
      </ScrollView>
    </>
  );
}

function Heading({ children }: { children: string }) {
  return <Text accessibilityRole="header" style={{ fontSize: 16, fontWeight: "500", color: theme.ink, marginTop: 6 }}>{children}</Text>;
}
