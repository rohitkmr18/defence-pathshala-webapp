import { type NextRequest, NextResponse } from "next/server";
import { afcatStagingAdmin } from "@/lib/afcat/staging-server";
import { createClient } from "@/lib/supabase/server";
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
    const viewer = request?.nextUrl?.searchParams.get("viewer") === "1"
      ? createClient().then(async (client) => {
          const { data: { user }, error } = await client.auth.getUser();
          if (error && error.name !== "AuthSessionMissingError" && error.status !== 401 && error.status !== 403) throw error;
          return !user || user.is_anonymous === true;
        })
      : Promise.resolve(undefined);
    const [{data,error},guest]=await Promise.all([query,viewer]);
    if (error) throw error;
    const tests = (data ?? []).map((t) => ({ ...t, title: afcatMockLabel(t.code, t.title) }));
    return NextResponse.json({ tests, guest }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "AFCAT unavailable" }, { status: 503 });
  }
}
