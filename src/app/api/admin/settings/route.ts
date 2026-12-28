import { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { adminError, adminGuard, json } from "@/lib/admin-http";
import { SETTINGS_KEYS, getSettings, saveSettings, type SettingsKey } from "@/lib/settings";

// Everything an admin can edit, including provider costs (admin-only; never sent to customers).
export async function GET(req: NextRequest) {
  const g = await adminGuard(req);
  if (g.error) return g.error;
  try {
    return json(await getSettings());
  } catch (err) {
    return adminError(err);
  }
}

// PUT { key: "pricing" | "services" | "providers", value } is validated, saved and audited (before and after).
export async function PUT(req: NextRequest) {
  const g = await adminGuard(req);
  if (g.error) return g.error;
  const body = (await req.json().catch(() => null)) as { key?: string; value?: unknown } | null;
  if (!body || !SETTINGS_KEYS.includes(body.key as SettingsKey)) return json({ error: "Unknown settings group." }, 400);
  try {
    const saved = await saveSettings(body.key as SettingsKey, body.value, g.admin.email);
    if (body.key === "pricing") revalidatePath("/"); // the homepage shows these prices
    return json(saved);
  } catch (err) {
    return adminError(err);
  }
}
