import { CONFIG } from "./config";
import { supabase } from "./supabase";

/**
 * Calls the Tennet web backend (/api/*) with the signed-in user's Supabase access token as a Bearer header.
 * The backend's getRequestUser() validates that token, so the mobile app reuses the exact same API as the website.
 * Responses are parsed defensively so a provider/platform timeout shows a clear message, not a JSON parse crash.
 */
export async function api<T = unknown>(
  path: string,
  opts: { method?: "GET" | "POST"; body?: unknown } = {}
): Promise<T> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  let res: Response;
  try {
    res = await fetch(`${CONFIG.apiBase}${path}`, {
      method: opts.method ?? "GET",
      headers: {
        Accept: "application/json",
        ...(opts.body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });
  } catch {
    throw new Error("No connection. Check your internet and try again.");
  }

  const text = await res.text().catch(() => "");
  let json: unknown = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (!res.ok || json === null) {
    const serverMsg = (json as { error?: string } | null)?.error;
    const fallback =
      res.status === 401
        ? "Your session expired. Please sign in again."
        : res.status >= 500
          ? "The service is temporarily unavailable. Please try again shortly."
          : "Something went wrong. Please try again.";
    throw new Error(serverMsg || fallback);
  }
  return json as T;
}

// ---- Shared response types (mirror the web backend) ----------------------------------------------

export interface LedgerEntry {
  id: string;
  label: string;
  detail: string | null;
  amount: number;
  direction: "credit" | "debit";
  status: string;
  createdAt: string;
}

export interface AccountSnapshot {
  user: { id: string; name: string; email: string; role: string; reference: string; memberSince: string | null };
  balance: number;
  ledger: LedgerEntry[];
  verifications: {
    id: string;
    type: string;
    queried: string;
    subjectName: string | null;
    status: string;
    cost: number;
    kind: string;
    createdAt: string;
  }[];
}

export interface IdentityResult {
  reference: string;
  type: "nin" | "bvn";
  idNumber: string;
  fullName: string;
  firstName: string;
  middleName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  phone: string;
  photo: string | null;
  costNaira: number;
}
