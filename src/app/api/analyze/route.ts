import { NextResponse } from "next/server";
import { Type, Schema } from "@google/genai";
import { generateStructuredJson } from "@/lib/gemini";
import { AtsAnalysisResult } from "@/types/resume";

const atsResponseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    overallScore: { type: Type.INTEGER },
    isAtsFriendly: { type: Type.BOOLEAN },
    summary: { type: Type.STRING },
    categories: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          score: { type: Type.INTEGER },
          feedback: { type: Type.STRING },
        },
        required: ["name", "score", "feedback"],
      },
    },
    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
    weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
    missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: [
    "overallScore",
    "isAtsFriendly",
    "summary",
    "categories",
    "strengths",
    "weaknesses",
    "missingKeywords",
  ],
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { resumeText, jobDescription } = body as {
      resumeText?: string;
      jobDescription?: string;
    };

    if (!resumeText || resumeText.trim().length < 50) {
      return NextResponse.json(
        { error: "Valid resume text is required for analysis." },
        { status: 400 }
      );
    }

    const prompt = `You are a strict, realistic Applicant Tracking System (ATS) parser and senior technical recruiter.
Analyze the following resume text${
      jobDescription
        ? " against the provided Target Job Description"
        : " for general industry ATS best practices"
    }.

Scoring Calibration:
- 50 or below: Poor ATS compatibility (missing sections, weak bullet points, no measurable impact, or major keyword gaps).
- 51 to 65: Needs improvement (basic structure is readable, but lacks quantified achievements, strong action verbs, or role-specific keywords).
- 66 to 100: ATS-friendly (well-structured, quantified achievements, strong keywords, clear section hierarchy).

Provide 3 categories: "Formatting & Structure", "Impact & Action Verbs", and "Keyword & Role Match".

--- RESUME TEXT ---
${resumeText.slice(0, 15000)}

${
  jobDescription
    ? `--- TARGET JOB DESCRIPTION ---\n${jobDescription.slice(0, 6000)}`
    : ""
}`;

    const result = await generateStructuredJson<AtsAnalysisResult>({
      prompt,
      schema: atsResponseSchema,
      temperature: 0.2,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("ATS Analyze Error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to analyze resume. Please try again.",
      },
      { status: 500 }
    );
  }
}
