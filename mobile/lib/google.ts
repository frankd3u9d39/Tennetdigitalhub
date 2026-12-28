import { supabase } from "./supabase";

/** Where Google sends people back to: app/auth.tsx. Supabase's Redirect URLs must allow it (tennet://**). It needs a
 *  path, because Supabase shortens a bare "tennet://" to "tennet:", which the app then fails to recognise. */
export const GOOGLE_RETURN_PATH = "auth";

let last: { code: string; done: Promise<void> } | null = null;

/** Swaps Google's one-time code for a login. The button and the return page can both receive the same code, and it only
 *  works once, so they share a single attempt. */
export function finishGoogleSignIn(code: string): Promise<void> {
  if (last?.code !== code) {
    last = {
      code,
      done: supabase.auth.exchangeCodeForSession(code).then(({ error }) => {
        if (error) throw new Error("Couldn't finish Google sign-in. Check your internet and try again.");
      }),
    };
  }
  return last.done;
}
