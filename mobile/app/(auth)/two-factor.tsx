import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { Redirect } from "expo-router";
import { useAuth } from "@/lib/auth";
import { theme } from "@/lib/theme";
import { AuthHero } from "@/components/AuthHero";
import { Button, Field, Input, Text } from "@/components/ui";

/** Second step of login for accounts with two-factor on. The server refuses every request until it is done. */
export default function TwoFactor() {
  const { session, needsCode, verifyCode, signOut } = useAuth();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!session) return <Redirect href="/(auth)/login" />;
  if (!needsCode) return <Redirect href="/(tabs)" />;

  const submit = async () => {
    if (code.length !== 6) { setError("Enter the 6-digit code."); return; }
    setBusy(true);
    setError("");
    try {
      await verifyCode(code); // on success the session is upgraded and the redirect above takes over
    } catch (e) {
      setCode("");
      setError(e instanceof Error ? e.message : "Couldn't check the code. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: theme.canvas }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 18, paddingVertical: 48, gap: 22, width: "100%", maxWidth: 480, alignSelf: "center" }}>
        <AuthHero title="Enter your code" text="Open your authenticator app for the 6-digit code." />

        <View style={{ gap: 16 }}>
          <Field label="Authentication code">
            <Input
              style={{ backgroundColor: theme.surface, textAlign: "center", fontSize: 22, letterSpacing: 8 }}
              value={code}
              onChangeText={(v) => setCode(v.replace(/\D/g, "").slice(0, 6))}
              onSubmitEditing={submit}
              placeholder="123456"
              keyboardType="number-pad"
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              autoFocus
            />
          </Field>

          {error ? <Text style={{ color: theme.danger, fontSize: 13.5, lineHeight: 19 }}>{error}</Text> : null}

          <Button label="Verify and continue" onPress={submit} loading={busy} />
          <Button label="Sign out" variant="secondary" onPress={signOut} />
          <Text style={{ fontSize: 12.5, lineHeight: 18, color: theme.inkFaint }}>Lost your phone? Contact support to reset two-factor on your account.</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
