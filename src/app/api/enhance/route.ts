import { NextResponse } from "next/server";
import { Type, Schema } from "@google/genai";
import { generateStructuredJson } from "@/lib/gemini";
import { AtsAnalysisResult, EnhancedResumeData } from "@/types/resume";

const enhancedResumeSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    fullName: { type: Type.STRING },
    headline: { type: Type.STRING },
    email: { type: Type.STRING },
    phone: { type: Type.STRING },
    location: { type: Type.STRING },
    linkedin: { type: Type.STRING },
    portfolio: { type: Type.STRING },
    summary: { type: Type.STRING },
    skills: { type: Type.ARRAY, items: { type: Type.STRING } },
    experience: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          role: { type: Type.STRING },
          company: { type: Type.STRING },
          location: { type: Type.STRING },
          duration: { type: Type.STRING },
          bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["role", "company", "location", "duration", "bullets"],
      },
    },
    projects: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          techStack: { type: Type.STRING },
          bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["name", "techStack", "bullets"],
      },
    },
    education: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          degree: { type: Type.STRING },
          institution: { type: Type.STRING },
          year: { type: Type.STRING },
        },
        required: ["degree", "institution", "year"],
      },
    },
  },
  required: [
    "fullName",
    "headline",
    "email",
    "phone",
    "location",
    "linkedin",
    "portfolio",
    "summary",
    "skills",
    "experience",
    "projects",
    "education",
  ],
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { resumeText, jobDescription, analysis } = body as {
      resumeText?: string;
      jobDescription?: string;
      analysis?: AtsAnalysisResult;
    };

    if (!resumeText) {
      return NextResponse.json(
        { error: "Resume text is required." },
        { status: 400 }
      );
    }

    const prompt = `You are an expert executive resume writer and ATS optimization specialist.
Rewrite and enhance the candidate's resume into a high-scoring, clean, ATS-friendly structure.

Strict Rules:
1. NEVER fabricate employers, job titles, degrees, or fake dates. Keep all factual history accurate.
2. Transform weak or passive duties into strong, action-verb-led achievement bullets (XYZ formula: Accomplished [X] as measured by [Y], by doing [Z]).
3. Naturally integrate the missing keywords and fix the weaknesses identified in the ATS audit below.
4. Keep empty strings "" for any optional contact field (like linkedin or portfolio) not present in the original resume.

--- ORIGINAL RESUME ---
${resumeText.slice(0, 15000)}

${jobDescription ? `--- TARGET JOB DESCRIPTION ---\n${jobDescription.slice(0, 6000)}\n` : ""}
${
  analysis
    ? `--- ATS AUDIT FEEDBACK TO FIX ---
Weaknesses: ${analysis.weaknesses.join("; ")}
Missing Keywords to Include Naturally: ${analysis.missingKeywords.join(", ")}`
    : ""
}`;

    const result = await generateStructuredJson<EnhancedResumeData>({
      prompt,
      schema: enhancedResumeSchema,
      temperature: 0.3,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Enhance API Error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to enhance resume.",
      },
      { status: 500 }
    );
  }
}
