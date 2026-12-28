import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { Link, Redirect, router } from "expo-router";
import { useAuth } from "@/lib/auth";
import { theme } from "@/lib/theme";
import { fonts } from "@/components/Text";
import { AuthHero } from "@/components/AuthHero";
import { GoogleButton, OrDivider } from "@/components/GoogleButton";
import { Button, Field, Input, Text } from "@/components/ui";

export default function Login() {
  const { session, signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (session) return <Redirect href="/(tabs)" />;

  const submit = async () => {
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await signIn(email, password);
      router.replace("/(tabs)");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: theme.canvas }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 18, paddingVertical: 48, gap: 22, width: "100%", maxWidth: 480, alignSelf: "center" }}>
        <AuthHero title="Welcome back" text="Sign in to verify, fund and pay from one wallet." />

        <View style={{ gap: 16 }}>
          <Field label="Email">
            <Input style={{ backgroundColor: theme.surface }}
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
          </Field>
          <Field label="Password">
            <Input style={{ backgroundColor: theme.surface }} value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry autoComplete="password" />
          </Field>

          {error ? <Text style={{ color: theme.danger, fontSize: 13 }}>{error}</Text> : null}

          <Button label="Sign in" onPress={submit} loading={busy} />
          <OrDivider />
          <GoogleButton />
        </View>

        <View style={{ flexDirection: "row", justifyContent: "center", gap: 6 }}>
          <Text style={{ color: theme.inkMuted, fontSize: 13.5 }}>New here?</Text>
          <Link href="/(auth)/signup" style={{ color: theme.accent, fontSize: 13.5, fontFamily: fonts.semibold }}>
            Create an account
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
