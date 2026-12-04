// Public configuration — safe to ship in the app (these are the same values the website exposes in its frontend).
//
// supabaseAnonKey: copy your "anon / publishable" key from Supabase → Project Settings → API (it starts with
// "sb_publishable_…" or "eyJ…"). It is a PUBLIC key, safe to embed. Row-level security + the server API protect data.
export const CONFIG = {
  /** Your deployed web backend. The app calls its /api/* routes. Use the canonical www host: the apex
   *  (tennetdigitalhub.com.ng) 308-redirects to www, and a CORS preflight can't follow a redirect. */
  apiBase: "https://www.tennetdigitalhub.com.ng",
  supabaseUrl: "https://gaadbjuuyjihbuewswpi.supabase.co",
  supabaseAnonKey: "sb_publishable_a_QUewR4LE5H6D9a6jL1_w_HhuXV3Vw",
};
