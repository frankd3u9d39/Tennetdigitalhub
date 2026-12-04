import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { Link, Redirect, router } from "expo-router";
import { useAuth } from "@/lib/auth";
import { theme } from "@/lib/theme";
import { Logo } from "@/components/Logo";
import { GoogleButton, OrDivider } from "@/components/GoogleButton";
import { Button, Field, Input } from "@/components/ui";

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
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 24, gap: 22 }}>
        <View style={{ gap: 10 }}>
          <Logo size={40} wordSize={28} />
          <Text style={{ fontSize: 14, color: theme.inkMuted }}>Sign in to your verification console.</Text>
        </View>

        <View style={{ gap: 16 }}>
          <Field label="Email">
            <Input
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
          </Field>
          <Field label="Password">
            <Input value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry autoComplete="password" />
          </Field>

          {error ? <Text style={{ color: theme.danger, fontSize: 13 }}>{error}</Text> : null}

          <Button label="Sign in" onPress={submit} loading={busy} />
          <OrDivider />
          <GoogleButton />
        </View>

        <View style={{ flexDirection: "row", justifyContent: "center", gap: 6 }}>
          <Text style={{ color: theme.inkMuted, fontSize: 13.5 }}>New here?</Text>
          <Link href="/(auth)/signup" style={{ color: theme.accent, fontSize: 13.5, fontWeight: "600" }}>
            Create an account
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
