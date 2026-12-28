import { useState } from "react";
import { ActivityIndicator, Platform, Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/components/Text";
import Svg, { Path } from "react-native-svg";
import * as WebBrowser from "expo-web-browser";
import { makeRedirectUri } from "expo-auth-session";
import * as QueryParams from "expo-auth-session/build/QueryParams";
import { finishGoogleSignIn, GOOGLE_RETURN_PATH } from "@/lib/google";
import { supabase } from "@/lib/supabase";
import { theme } from "@/lib/theme";

// Native deep links from the OAuth browser tab back into the app need this.
WebBrowser.maybeCompleteAuthSession();

function GoogleMark() {
  return (
    <Svg width={18} height={18} viewBox="0 0 48 48">
      <Path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.9 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"/>
      <Path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
      <Path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.1-11.3-7.8l-6.5 5C9.6 39.6 16.2 44 24 44z"/>
      <Path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.6l6.2 5.2C40.9 34.9 44 30 44 24c0-1.3-.1-2.3-.4-3.5z"/>
    </Svg>
  );
}

export function GoogleButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const signIn = async () => {
    setBusy(true);
    setError("");
    try {
      const redirectTo = makeRedirectUri(Platform.OS === "web" ? {} : { path: GOOGLE_RETURN_PATH });
      const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo, skipBrowserRedirect: Platform.OS !== "web" },
      });
      if (oauthError) throw oauthError;

      // On web, Supabase redirects the page to Google and back automatically (detectSessionInUrl completes it).
      if (Platform.OS === "web") return;

      // On native: open the OAuth flow in a browser tab, then exchange the returned code for a session.
      if (!data?.url) throw new Error("Could not start Google sign-in.");
      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
      if (result.type !== "success" || !result.url) {
        setBusy(false);
        return; // closed by the user, or Android handed the return to app/auth.tsx
      }
      const { params, errorCode } = QueryParams.getQueryParams(result.url);
      if (errorCode) throw new Error(errorCode);
      if (params.code) {
        await finishGoogleSignIn(params.code);
      } else if (params.access_token) {
        const { error: sErr } = await supabase.auth.setSession({
          access_token: params.access_token,
          refresh_token: params.refresh_token,
        });
        if (sErr) throw sErr;
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Google sign-in failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ gap: 8 }}>
      <Pressable accessibilityRole="button" onPress={signIn} disabled={busy} style={({ pressed }) => [styles.btn, (busy || pressed) && { opacity: 0.8 }]}>
        {busy ? <ActivityIndicator color={theme.ink} /> : (
          <>
            <GoogleMark />
            <Text style={styles.text}>Continue with Google</Text>
          </>
        )}
      </Pressable>
      {error ? <Text style={{ color: theme.danger, fontSize: 12.5, textAlign: "center" }}>{error}</Text> : null}
    </View>
  );
}

export function OrDivider() {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      <View style={{ flex: 1, height: 1, backgroundColor: theme.border }} />
      <Text style={{ color: theme.inkFaint, fontSize: 12 }}>or</Text>
      <View style={{ flex: 1, height: 1, backgroundColor: theme.border }} />
    </View>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.surface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  text: { color: theme.ink, fontSize: 15, fontWeight: "500" },
});
