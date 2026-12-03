import { NextResponse } from "next/server";
import { getAccountSnapshot } from "@/lib/db";
import { getRequestUser } from "@/lib/auth-server";

export async function GET(req: Request) {
  const user = await getRequestUser(req);
  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  try {
    const snapshot = await getAccountSnapshot(user.email);
    return NextResponse.json({ ...snapshot, user: { ...snapshot.user, avatarUrl: user.avatarUrl ?? null } });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load account." },
      { status: 500 }
    );
  }
}
