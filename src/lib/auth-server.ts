import "server-only";
import { createClient } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { pool } from "@/lib/pg";

export interface AuthUser {
  uid: string;
  email: string;
  /** The Google profile picture, when they signed in with Google. Read from the login itself; never stored by us. */
  avatarUrl?: string | null;
}

/** Only accept Google's own picture hosts, so the account metadata (which a user can edit) can't point us at any other site. */
function googleAvatar(meta: Record<string, unknown> | undefined): string | null {
  const raw = meta?.avatar_url ?? meta?.picture;
  if (typeof raw !== "string") return null;
  try {
    const u = new URL(raw);
    return u.protocol === "https:" && u.hostname.endsWith(".googleusercontent.com") ? u.toString() : null;
  } catch {
    return null;
  }
}

export interface AuthState {
  user: AuthUser | null;
  /** The account has two-factor on, but this login hasn't entered its code yet. */
  needsMfa: boolean;
  /** The account has a verified authenticator-app factor (so it can be required for admin access). */
  hasMfa: boolean;
  /** An admin has suspended this account: it can log in but can use nothing. */
  suspended: boolean;
  isAdmin: boolean;
}

/**
 * Who is logged in, verified with Supabase Auth (not just read from the cookie), whether they still owe a
 * two-factor code (a verified authenticator factor means the session must be at assurance level "aal2"),
 * and whether an admin has suspended them or made them an admin.
 */
export async function getAuthState(): Promise<AuthState> {
  const none: AuthState = { user: null, needsMfa: false, hasMfa: false, suspended: false, isAdmin: false };
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user?.email) return none;

  const hasMfa = (data.user.factors ?? []).some((f) => f.factor_type === "totp" && f.status === "verified");
  let needsMfa = false;
  if (hasMfa) {
    const { data: claims } = await supabase.auth.getClaims();
    needsMfa = claims?.claims?.aal !== "aal2";
  }

  const row = (await pool.query(`select suspended_at, is_admin from public.app_users where email = $1`, [data.user.email])).rows[0];
  const envAdmins = (process.env.ADMIN_EMAILS || "ibehpromise30@gmail.com,jackcojahk@gmail.com")
    .toLowerCase()
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const isEmailAdmin = envAdmins.includes(data.user.email.toLowerCase());

  return {
    user: { uid: data.user.id, email: data.user.email, avatarUrl: googleAvatar(data.user.user_metadata) },
    needsMfa,
    hasMfa,
    suspended: Boolean(row?.suspended_at),
    isAdmin: Boolean(row?.is_admin || isEmailAdmin),
  };
}

/**
 * The fully authenticated user for data and money APIs. Returns null if two-factor is on and this login hasn't
 * completed it, or if the account is suspended, so neither a stolen password nor a suspended account can spend or read.
 */
export async function getSessionUser(): Promise<AuthUser | null> {
  const { user, needsMfa, suspended } = await getAuthState();
  return user && !needsMfa && !suspended ? user : null;
}

/**
 * The native (mobile) app authenticates with a Supabase access token in the `Authorization: Bearer …` header instead
 * of a browser cookie. Validate the token with Supabase, then apply the same suspended check as the web session.
 * Supabase issues a token as soon as the password is right, before any two-factor code, so an account with two-factor
 * on must present a token that was upgraded by entering the code ("aal2"), exactly like the website.
 */
export async function getBearerUser(req: Request): Promise<AuthUser | null> {
  const header = req.headers.get("authorization") || req.headers.get("Authorization");
  if (!header?.startsWith("Bearer ")) return null;
  const token = header.slice(7).trim();
  if (!token) return null;

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user?.email) return null;

  if ((data.user.factors ?? []).some((f) => f.factor_type === "totp" && f.status === "verified")) {
    const { data: claims } = await supabase.auth.getClaims(token);
    if (claims?.claims?.aal !== "aal2") return null;
  }

  const row = (await pool.query(`select suspended_at from public.app_users where email = $1`, [data.user.email])).rows[0];
  if (row?.suspended_at) return null;

  return { uid: data.user.id, email: data.user.email, avatarUrl: googleAvatar(data.user.user_metadata) };
}

/**
 * The authenticated user for an API request, from either source: a Bearer token (mobile app) or the browser session
 * cookie (web). Use this in API routes that both the website and the mobile app call. A request that sends a token is
 * judged on that token alone: it never falls back to the cookie, because the proxy skips its same-site check for it.
 */
export async function getRequestUser(req: Request): Promise<AuthUser | null> {
  return req.headers.get("authorization")?.startsWith("Bearer ") ? getBearerUser(req) : getSessionUser();
}

/** Admins must have two-factor set up, unless REQUIRE_ADMIN_MFA is explicitly set to "false". */
export function adminMfaRequired(): boolean {
  return process.env.REQUIRE_ADMIN_MFA !== "false";
}

/**
 * An administrator: flagged admin in the database (or ADMIN_EMAILS env), not suspended, two-factor completed, and
 * (by default) two-factor actually enrolled — so a stolen admin password with no second factor can't reach admin.
 * An admin without a factor is not locked out: they can enrol one on /settings, which is not admin-gated.
 */
export async function getAdminUser(): Promise<AuthUser | null> {
  const s = await getAuthState();
  if (!s.user || !s.isAdmin || s.needsMfa || s.suspended) return null;
  if (adminMfaRequired() && !s.hasMfa) return null;
  return s.user;
}
