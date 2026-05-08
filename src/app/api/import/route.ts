import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { importCsv } from "@/lib/csv/import";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  let csvText: string;
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof Blob)) {
      return NextResponse.json({ error: "Missing file" }, { status: 400 });
    }
    csvText = await file.text();
  } catch (err) {
    return NextResponse.json(
      { error: `Could not read upload: ${(err as Error).message}` },
      { status: 400 },
    );
  }

  try {
    const supabase = getAdminSupabase();
    const result = await importCsv(supabase, csvText);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 500 },
    );
  }
}
