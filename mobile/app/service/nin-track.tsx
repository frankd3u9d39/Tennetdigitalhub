import { useCallback, useEffect, useState } from "react";
import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, View } from "react-native";
import { api } from "@/lib/api";
import { theme } from "@/lib/theme";
import { Button, Card, Field, Input, ServiceHero, Text } from "@/components/ui";
import { Detail } from "./lookup";

interface OrderStatus {
  reference_id?: string;
  service_name?: string;
  service_type?: string;
  status?: string;
  status_detail?: string;
  notes?: string;
  submitted_at?: string;
  completed_at?: string;
}

/** Checks a NIN modification or validation order with the provider. Free to use. */
export default function NinTrack() {
  const { ref } = useLocalSearchParams<{ ref?: string }>();
  const [reference, setReference] = useState(ref ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<OrderStatus | null>(null);

  const check = useCallback(async (value: string) => {
    const clean = value.trim();
    setError("");
    setResult(null);
    if (!clean) { setError("Enter your tracking reference."); return; }
    setBusy(true);
    try {
      setResult(await api<OrderStatus>(`/api/verify/nin-modification?reference_id=${encodeURIComponent(clean)}`));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not check the order.");
    } finally {
      setBusy(false);
    }
  }, []);

  // Coming from a finished order, look it up straight away.
  useEffect(() => {
    if (ref) check(ref);
  }, [ref, check]);

  const status = result?.status ?? "processing";
  const tone =
    status === "completed" ? { bg: theme.successSoft, fg: theme.success }
    : status === "rejected" || status === "failed" ? { bg: theme.dangerSoft, fg: theme.danger }
    : { bg: theme.warnSoft, fg: theme.warn };
  const note = result?.status_detail || result?.notes;

  return (
    <>
      <Stack.Screen options={{ title: "Track a NIN order" }} />
      <ScrollView contentContainerStyle={{ padding: 18, gap: 16 }} keyboardShouldPersistTaps="handled">
        <ServiceHero id="nin-track" />
        <Card style={{ gap: 16 }}>
          <Field label="Tracking reference">
            <Input value={reference} onChangeText={setReference} placeholder="From your order confirmation" autoCapitalize="characters" autoCorrect={false} />
          </Field>
          {error ? <Text style={{ color: theme.danger, fontSize: 13.5, lineHeight: 19 }}>{error}</Text> : null}
          <Button label="Check status" onPress={() => check(reference)} loading={busy} />
        </Card>

        {result ? (
          <Card style={{ gap: 14 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <Text style={{ flex: 1, fontSize: 17, fontWeight: "500", color: theme.ink }}>{result.service_name || "NIN order"}</Text>
              <View style={{ backgroundColor: tone.bg, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 }}>
                <Text style={{ fontSize: 12.5, fontWeight: "500", textTransform: "capitalize", color: tone.fg }}>{status}</Text>
              </View>
            </View>
            {note ? <Text style={{ fontSize: 13.5, lineHeight: 19, color: theme.inkMuted }}>{note}</Text> : null}
            <View style={{ height: 1, backgroundColor: theme.border }} />
            <Detail label="Reference" value={result.reference_id || reference.trim()} />
            {result.submitted_at ? <Detail label="Submitted" value={result.submitted_at} /> : null}
            {result.completed_at ? <Detail label="Completed" value={result.completed_at} /> : null}
          </Card>
        ) : null}
      </ScrollView>
    </>
  );
}
