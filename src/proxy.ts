import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";

const PROTECTED_PREFIXES = ["/dashboard", "/wallet", "/history", "/settings", "/verify", "/two-factor", "/admin"];
const AUTH_PAGES = ["/login", "/signup"];

// CSRF defence for the API: a state-changing request must come from this same site. Browsers always attach an Origin
// header to cross-site POST/PUT/PATCH/DELETE, so we require Origin's host to match the request host. The Paystack
// webhook is called server-to-server (no Origin) and is verified by its HMAC signature instead, so it is exempt.
const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);

// CORS for the API, so the mobile app (and any browser/PWA client on another origin) can call it. Credentials
// (cookies) are deliberately NOT allowed cross-origin — the app authenticates with a Bearer token, so the website's
// cookie session is never exposed to other sites.
function corsHeaders(origin: string | null): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": origin || "*",
    "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "authorization, content-type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function csrfBlocked(req: NextRequest): boolean {
  if (!MUTATING.has(req.method)) return false;
  if (req.nextUrl.pathname.startsWith("/api/webhooks/")) return false;
  // Bearer-token requests (the mobile app) carry no cookies, so they can't be forged via CSRF. The token itself is
  // the proof of identity, and an attacker's page cannot read or set it. Skip the same-origin check for them.
  if ((req.headers.get("authorization") || "").startsWith("Bearer ")) return false;
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  try {
    return !(origin && host && new URL(origin).host === host);
  } catch {
    return true;
  }
}

export async function proxy(req: NextRequest) {
  // API requests only need the same-origin check; they re-verify the session themselves and don't use the page
  // redirect logic below, so handle and return early (keeps the Supabase round-trip off every API call).
  if (req.nextUrl.pathname.startsWith("/api/")) {
    const origin = req.headers.get("origin");
    // Answer the CORS preflight directly (no redirect), so cross-origin app/web clients can call the API.
    if (req.method === "OPTIONS") {
      return new NextResponse(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (csrfBlocked(req)) {
      return NextResponse.json(
        { error: "Cross-site request refused." },
        { status: 403, headers: { "Cache-Control": "no-store", ...corsHeaders(origin) } }
      );
    }
    const res = NextResponse.next({ request: req });
    for (const [k, v] of Object.entries(corsHeaders(origin))) res.headers.set(k, v);
    return res;
  }

  let res = NextResponse.next({ request: req });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (toSet) => {
          toSet.forEach(({ name, value }) => req.cookies.set(name, value));
          res = NextResponse.next({ request: req });
          toSet.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
        },
      },
    }
  );

  // Verifies the JWT (and refreshes it when needed). The (app) layout and every API route
  // re-check the session with Supabase Auth.
  const { data } = await supabase.auth.getClaims();
  let signedIn = Boolean(data?.claims);
  const { pathname } = req.nextUrl;

  // A token can still look valid after its user was deleted or its session revoked. On the login pages, confirm
  // with Supabase and clear the dead cookie; otherwise /login -> /dashboard -> /login would redirect forever.
  if (signedIn && AUTH_PAGES.includes(pathname)) {
    const { data: current, error } = await supabase.auth.getUser();
    if (error || !current.user) {
      await supabase.auth.signOut({ scope: "local" });
      signedIn = false;
    }
  }

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (isProtected && !signedIn) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    // Keep the query string too (e.g. Paystack's ?reference=… when a customer returns after their session expired).
    url.searchParams.set("next", pathname + req.nextUrl.search);
    return NextResponse.redirect(url);
  }

  if (AUTH_PAGES.includes(pathname) && signedIn) {
    const url = req.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return res;
}

export const config = {
  matcher: [
    "/api/:path*",
    "/dashboard/:path*",
    "/wallet/:path*",
    "/history/:path*",
    "/settings/:path*",
    "/verify/:path*",
    "/admin/:path*",
    "/two-factor",
    "/login",
    "/signup",
  ],
};
