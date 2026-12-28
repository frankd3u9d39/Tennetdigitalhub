import { useState } from "react";
import { Stack } from "expo-router";
import { Image, Platform, Pressable, ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { CONFIG } from "@/lib/config";
import { formatNaira } from "@/lib/format";
import { supabase } from "@/lib/supabase";
import { theme } from "@/lib/theme";
import { Button, Card, Field, Input, ServiceHero, OptionRow, Text } from "@/components/ui";

// Prices match CAC_PRICING on the server, which is what actually gets charged.
const TYPES: { key: "business_name" | "company_1m" | "ngo"; label: string; price: number }[] = [
  { key: "business_name", label: "Business name", price: 18000 },
  { key: "company_1m", label: "Company (₦1M shares)", price: 45000 },
  { key: "ngo", label: "NGO or trustees", price: 85000 },
];

export default function Cac() {
  const [type, setType] = useState<"business_name" | "company_1m" | "ngo">("business_name");
  const [owner, setOwner] = useState("");
  const [image, setImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const price = TYPES.find((t) => t.key === type)!.price;

  const pick = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
    if (!res.canceled && res.assets[0]) setImage(res.assets[0]);
  };

  const submit = async () => {
    setError("");
    setDone("");
    if (!owner.trim()) { setError("Enter the owner's full name."); return; }
    if (!image) { setError("Attach a passport photograph."); return; }
    setBusy(true);
    try {
      const form = new FormData();
      form.append("type", type);
      form.append("ownerFullname", owner.trim());
      if (Platform.OS === "web") {
        const blob = await (await fetch(image.uri)).blob();
        form.append("passport", blob, image.fileName || "passport.jpg");
      } else {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        form.append("passport", { uri: image.uri, name: image.fileName || "passport.jpg", type: image.mimeType || "image/jpeg" } as any);
      }
      const { data } = await supabase.auth.getSession();
      const res = await fetch(`${CONFIG.apiBase}/api/cac/register`, {
        method: "POST",
        headers: { ...(data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {}) },
        body: form,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Submission failed.");
      setDone(`Registration submitted${json.reference ? ` (Ref: ${json.reference})` : ""}. We'll process it and update you.`);
      setImage(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Submission failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: "CAC registration" }} />
      <ScrollView contentContainerStyle={{ padding: 18, gap: 16 }} keyboardShouldPersistTaps="handled">
        <ServiceHero id="cac" price={price} />
        <Card style={{ gap: 16 }}>
          <Field label="Registration type">
            <View style={{ gap: 8 }}>
              {TYPES.map((t) => {
                const on = type === t.key;
                return (
                  <OptionRow key={t.key} label={t.label} price={t.price} on={on} onPress={() => setType(t.key)} />
                );
              })}
            </View>
          </Field>

          <Field label="Owner's full name"><Input value={owner} onChangeText={setOwner} placeholder="e.g. Ibeh Promise" /></Field>

          <Field label="Passport photograph">
            <Pressable onPress={pick} accessibilityRole="button" style={{ borderRadius: 18, borderWidth: 1.5, borderStyle: "dashed", borderColor: theme.border, backgroundColor: theme.surfaceRaised, padding: 16, alignItems: "center", gap: 8 }}>
              {image ? (
                <Image source={{ uri: image.uri }} style={{ width: 90, height: 110, borderRadius: 8 }} />
              ) : (
                <Ionicons name="cloud-upload-outline" size={28} color={theme.accent} />
              )}
              <Text style={{ color: theme.inkMuted, fontSize: 12.5 }}>{image ? "Tap to change photo" : "Tap to upload a passport photo"}</Text>
            </Pressable>
          </Field>

          {error ? <Text style={{ color: theme.danger, fontSize: 13 }}>{error}</Text> : null}
          {done ? (
            <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
              <Ionicons name="checkmark-circle" size={18} color={theme.success} />
              <Text style={{ flex: 1, color: theme.success, fontSize: 13 }}>{done}</Text>
            </View>
          ) : null}
          <Button label={`Submit for ${formatNaira(price)}`} onPress={submit} loading={busy} />
          <Text style={{ fontSize: 12.5, lineHeight: 18, color: theme.inkFaint }}>CAC registration is processed with the Corporate Affairs Commission and takes a few business days. If it can&apos;t be submitted, your wallet is refunded.</Text>
        </Card>
      </ScrollView>
    </>
  );
}
