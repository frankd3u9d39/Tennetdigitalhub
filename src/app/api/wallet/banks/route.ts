import { NextResponse } from "next/server";
import { getRequestUser } from "@/lib/auth-server";
import { WITHDRAWAL_BANKS } from "@/lib/banks";

export async function GET(req: Request) {
  const user = await getRequestUser(req);
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  return NextResponse.json({ banks: WITHDRAWAL_BANKS });
}
