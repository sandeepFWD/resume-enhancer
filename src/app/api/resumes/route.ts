import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { EnhancedResumeData } from "@/types/resume";

// GET all saved resumes for the logged-in user
export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabaseAdmin
    .from("resumes")
    .select("id, title, resume_data, updated_at")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ resumes: data });
}

// POST create or update a saved resume
export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    id?: string;
    title?: string;
    resumeData: EnhancedResumeData;
  };

  if (!body.resumeData) {
    return NextResponse.json({ error: "Missing resume data" }, { status: 400 });
  }

  const title =
    body.title?.trim() ||
    `${body.resumeData.fullName || "Untitled"} - ${body.resumeData.headline || "Resume"}`;

  if (body.id) {
    // Update existing saved resume
    const { data, error } = await supabaseAdmin
      .from("resumes")
      .update({
        title,
        resume_data: body.resumeData,
        updated_at: new Date().toISOString(),
      })
      .eq("id", body.id)
      .eq("user_id", userId)
      .select("id, title, resume_data, updated_at")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ resume: data });
  }

  // Insert new saved resume
  const { data, error } = await supabaseAdmin
    .from("resumes")
    .insert({
      user_id: userId,
      title,
      resume_data: body.resumeData,
    })
    .select("id, title, resume_data, updated_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ resume: data });
}

// DELETE a saved resume
export async function DELETE(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Resume ID required" }, { status: 400 });
  }

  const { error } = await supabaseAdmin
    .from("resumes")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
