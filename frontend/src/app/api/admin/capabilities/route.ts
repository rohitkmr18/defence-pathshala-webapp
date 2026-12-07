import { NextResponse } from "next/server";
import { checkIsAdmin } from "@/lib/admin";

export async function GET() {
  const { isAdmin } = await checkIsAdmin();
  return NextResponse.json({ canManageDataset: isAdmin }, { headers: { "Cache-Control": "no-store" } });
}
