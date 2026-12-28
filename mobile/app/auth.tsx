import { useEffect, useState } from "react";
import { ActivityIndicator, Platform, View } from "react-native";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useAuth } from "@/lib/auth";
import { finishGoogleSignIn } from "@/lib/google";
import { theme } from "@/lib/theme";
import { Button, Text } from "@/components/ui";

/** Google sign-in returns here. Finishing the login on this page works even if Android closed the app meanwhile. */
export default function GoogleReturn() {
  const { session, loading } = useAuth();
  const { code, error: refused } = useLocalSearchParams<{ code?: string; error?: string }>();
  const [error, setError] = useState("");

  useEffect(() => {
    // In a browser, Supabase completes the login by itself.
    if (!code || Platform.OS === "web") return;
    finishGoogleSignIn(code).catch((e) => setError(e instanceof Error ? e.message : "Google sign-in failed."));
  }, [code]);

  if (session) return <Redirect href="/" />;
  if (!loading && !code && !refused) return <Redirect href="/(auth)/login" />;

  const message = error || (refused ? "Google sign-in was cancelled or refused." : "");

  return (
    <View style={{ flex: 1, justifyContent: "center", gap: 18, padding: 24, backgroundColor: theme.canvas, width: "100%", maxWidth: 480, alignSelf: "center" }}>
      {message ? (
        <>
          <Text style={{ textAlign: "center", fontSize: 15, lineHeight: 22, color: theme.ink }}>{message}</Text>
          <Button label="Back to sign in" onPress={() => router.replace("/(auth)/login")} />
        </>
      ) : (
        <>
          <ActivityIndicator color={theme.accent} size="large" />
          <Text style={{ textAlign: "center", fontSize: 14, color: theme.inkMuted }}>Signing you in…</Text>
        </>
      )}
    </View>
  );
}
