import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { Link, Redirect, router } from "expo-router";
import { useAuth } from "@/lib/auth";
import { theme } from "@/lib/theme";
import { fonts } from "@/components/Text";
import { AuthHero } from "@/components/AuthHero";
import { GoogleButton, OrDivider } from "@/components/GoogleButton";
import { Button, Field, Input, Text } from "@/components/ui";

export default function Signup() {
  const { session, signUp } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  if (session) return <Redirect href="/(tabs)" />;

  const submit = async () => {
    if (!name.trim() || !email.trim() || password.length < 6) {
      setError("Enter your name, email, and a password of at least 6 characters.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { needsConfirmation } = await signUp(name, email, password);
      if (needsConfirmation) {
        setNotice("Check your email to confirm your account, then sign in.");
      } else {
        router.replace("/(tabs)");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create account.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: theme.canvas }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 18, paddingVertical: 48, gap: 22, width: "100%", maxWidth: 480, alignSelf: "center" }}>
        <AuthHero title="Create account" text="Start verifying in minutes." />

        <View style={{ gap: 16 }}>
          <Field label="Full name">
            <Input style={{ backgroundColor: theme.surface }} value={name} onChangeText={setName} placeholder="Ibeh Promise" autoComplete="name" />
          </Field>
          <Field label="Email">
            <Input style={{ backgroundColor: theme.surface }} value={email} onChangeText={setEmail} placeholder="you@example.com" autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
          </Field>
          <Field label="Password">
            <Input style={{ backgroundColor: theme.surface }} value={password} onChangeText={setPassword} placeholder="At least 6 characters" secureTextEntry autoComplete="password-new" />
          </Field>

          {error ? <Text style={{ color: theme.danger, fontSize: 13 }}>{error}</Text> : null}
          {notice ? <Text style={{ color: theme.success, fontSize: 13 }}>{notice}</Text> : null}

          <Button label="Create account" onPress={submit} loading={busy} />
          <OrDivider />
          <GoogleButton />
        </View>

        <View style={{ flexDirection: "row", justifyContent: "center", gap: 6 }}>
          <Text style={{ color: theme.inkMuted, fontSize: 13.5 }}>Already have an account?</Text>
          <Link href="/(auth)/login" style={{ color: theme.accent, fontSize: 13.5, fontFamily: fonts.semibold }}>
            Sign in
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
