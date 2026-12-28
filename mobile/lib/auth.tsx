import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "./supabase";

interface AuthState {
  session: Session | null;
  loading: boolean;
  /** The account has two-factor on and this login hasn't entered its code yet. */
  needsCode: boolean;
  verifyCode: (code: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<{ needsConfirmation: boolean }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  session: null,
  loading: true,
  needsCode: false,
  verifyCode: async () => {},
  signIn: async () => {},
  signUp: async () => ({ needsConfirmation: false }),
  signOut: async () => {},
});

const hasTwoFactor = (user: User | null | undefined) =>
  (user?.factors ?? []).some((f) => f.factor_type === "totp" && f.status === "verified");

/** Whether this login already entered its code. Only decides which screen to show; the server does the real check. */
function codeEntered(session: Session): boolean {
  try {
    const payload = session.access_token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload)).aal === "aal2";
  } catch {
    return false;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [twoFactorUser, setTwoFactorUser] = useState<string | null>(null);
  const userId = session?.user.id;

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  // The saved login may predate two-factor being switched on (on the website), so ask for the account's current state.
  useEffect(() => {
    if (!userId) return;
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (active && data.user) setTwoFactorUser(hasTwoFactor(data.user) ? data.user.id : null);
    });
    return () => { active = false; };
  }, [userId]);

  const needsCode = Boolean(session && !codeEntered(session) && (hasTwoFactor(session.user) || twoFactorUser === userId));

  const verifyCode = useCallback(async (code: string) => {
    const { data, error: listError } = await supabase.auth.mfa.listFactors();
    const factorId = data?.totp[0]?.id;
    if (listError || !factorId) throw new Error("Couldn't check the code. Check your internet and try again.");
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
    if (!error) return;
    if (error.code === "mfa_verification_failed" || error.code === "mfa_challenge_expired") {
      throw new Error("That code is incorrect or has expired. Check your authenticator app and try again.");
    }
    if (error.status === 429) throw new Error("Too many tries. Wait a minute, then try again.");
    throw new Error("Couldn't check the code. Check your internet and try again.");
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw new Error(error.message);
  }, []);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { name: name.trim() } },
    });
    if (error) throw new Error(error.message);
    // When email confirmation is on, there is no active session until the user confirms.
    return { needsConfirmation: !data.session };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  return (
    <AuthContext.Provider value={{ session, loading, needsCode, verifyCode, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
