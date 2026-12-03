// Public configuration — safe to ship in the app (these are the same values the website exposes in its frontend).
//
// supabaseAnonKey: copy your "anon / publishable" key from Supabase → Project Settings → API (it starts with
// "sb_publishable_…" or "eyJ…"). It is a PUBLIC key, safe to embed. Row-level security + the server API protect data.
export const CONFIG = {
  /** Your deployed web backend. The app calls its /api/* routes. */
  apiBase: "https://tennetdigitalhub.com.ng",
  supabaseUrl: "https://gaadbjuuyjihbuewswpi.supabase.co",
  supabaseAnonKey: "PASTE_YOUR_SUPABASE_PUBLISHABLE_KEY",
};
