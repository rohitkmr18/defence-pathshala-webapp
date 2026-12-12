import { type NextRequest, NextResponse } from "next/server";
import { afcatStagingAdmin } from "@/lib/afcat/staging-server";
import { isMockUuid } from "@/lib/mock/engine";
import { afcatMockLabel } from "@/lib/afcat/mock-labels";

export const dynamic = "force-dynamic";
export async function GET(request?: NextRequest) {
  const testId=request?.nextUrl?.searchParams.get("testId")??null;
  if(testId!==null&&!isMockUuid(testId))return NextResponse.json({error:"Invalid test ID"},{status:400});
  try {
    const db = afcatStagingAdmin();
    let query = db.from("afcat_tests")
      .select("id,code,kind,section,title,duration_seconds,expected_questions,max_marks,release_version")
      .eq("status", "PUBLISHED").eq("kind", "FULL_MOCK").like("code", "AFCAT-FM%").order("code");
    if(testId)query=query.eq("id",testId);
    const {data,error}=await query;
    if (error) throw error;
    const tests = (data ?? []).map((t) => ({ ...t, title: afcatMockLabel(t.code, t.title) }));
    return NextResponse.json({ tests }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "AFCAT unavailable" }, { status: 503 });
  }
}
