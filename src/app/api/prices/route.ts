import { NextRequest, NextResponse } from "next/server";
import { getRequestUser } from "@/lib/auth-server";
import { CAC_PRICING } from "@/lib/cac-orders";
import { EXAM_PRICES } from "@/lib/exam-orders";
import { MODIFICATION_PRICING } from "@/lib/modifications";
import { RETRIEVAL_CONFIG } from "@/lib/retrieval";
import { getSettings } from "@/lib/settings";

/** Keeps only the customer price from a server price table, dropping our cost. */
function pricesOnly(table: Record<string, { price: number }>): Record<string, number> {
  return Object.fromEntries(Object.entries(table).map(([key, row]) => [key, row.price]));
}

// What customers see, on the website and in the mobile app: the prices they pay, the markup rules (so the screen can
// show the exact total before they pay), and which services are on. Provider costs and anything admin-only are NOT
// included.
export async function GET(req: NextRequest) {
  if (!(await getRequestUser(req))) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  const { pricing, services } = await getSettings();
  return NextResponse.json({
    identity: pricing.identity,
    slips: pricing.slips,
    markup: pricing.markup,
    services,
    retrieval: pricesOnly(RETRIEVAL_CONFIG),
    modification: pricesOnly(MODIFICATION_PRICING),
    cac: pricesOnly(CAC_PRICING),
    exam: pricesOnly(EXAM_PRICES),
  });
}
