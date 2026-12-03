"use client";

import { useState } from "react";
import {
  ArrowLeft,
  Download,
  Save,
  Check,
  Plus,
  Trash2,
  Eye,
  Edit3,
  Briefcase,
} from "lucide-react";
import { EnhancedResumeData, ExperienceItem } from "@/types/resume";
import { RichExperienceEditor } from "./RichExperienceEditor";
import { downloadResumePdf } from "../../lib/downloadPdf";

function escapeHtml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function bulletsToHtml(bullets: string[]): string {
  if (!bullets || bullets.length === 0) {
    return "<ul><li>Key responsibility or measurable achievement...</li></ul>";
  }
  return `<ul>${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>`;
}

interface ResumeEditorPreviewProps {
  initialData: EnhancedResumeData;
  onBackToScore: () => void;
  onSaveGuest: (data: EnhancedResumeData) => void;
  isSignedIn?: boolean;
}

export function ResumeEditorPreview({
  initialData,
  onBackToScore,
  onSaveGuest,
  isSignedIn = false,
}: ResumeEditorPreviewProps) {
  const [resume, setResume] = useState<EnhancedResumeData>(() => ({
    ...initialData,
    experience: (initialData.experience || []).map((exp) => ({
      ...exp,
      descriptionHtml: exp.descriptionHtml ?? bulletsToHtml(exp.bullets),
    })),
  }));
  const [newSkill, setNewSkill] = useState<string>("");
  const [savedToast, setSavedToast] = useState<boolean>(false);
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");

  const updateField = <K extends keyof EnhancedResumeData>(
    key: K,
    value: EnhancedResumeData[K],
  ) => {
    setResume((prev) => ({ ...prev, [key]: value }));
  };

  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed || resume.skills.includes(trimmed)) return;
    updateField("skills", [...resume.skills, trimmed]);
    setNewSkill("");
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    updateField(
      "skills",
      resume.skills.filter((s) => s !== skillToRemove),
    );
  };

  const handleUpdateEmployer = <K extends keyof ExperienceItem>(
    idx: number,
    field: K,
    value: ExperienceItem[K],
  ) => {
    const updated = [...resume.experience];
    updated[idx] = { ...updated[idx], [field]: value };
    updateField("experience", updated);
  };

  const handleAddEmployer = () => {
    const newEmployer: ExperienceItem = {
      role: "Frontend Developer",
      company: "Company Name",
      location: "City, Country",
      duration: "Jan 2023 – Present",
      bullets: [],
      descriptionHtml:
        "<ul><li>Built scalable web features and improved performance by <strong>30%</strong>.</li></ul>",
    };
    updateField("experience", [...resume.experience, newEmployer]);
  };

  const handleRemoveEmployer = (idx: number) => {
    updateField(
      "experience",
      resume.experience.filter((_, i) => i !== idx),
    );
  };

  const handleSave = () => {
    onSaveGuest(resume);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const handleDownloadPdf = () => {
    downloadResumePdf(resume);
  };

  return (
    <section className="mx-auto w-full max-w-7xl space-y-6">
      {/* Top Action Toolbar */}
      <header className="no-print flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={onBackToScore}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to ATS Score
        </button>

        {/* Mobile Edit / Preview Switcher */}
        <nav className="flex rounded-xl bg-slate-100 p-1 lg:hidden dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setMobileTab("edit")}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              mobileTab === "edit"
                ? "bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("preview")}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              mobileTab === "preview"
                ? "bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </button>
        </nav>

        <aside className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
          >
                        {savedToast ? (
              <>
                <Check className="h-4 w-4 text-emerald-500" />
                {isSignedIn ? "Saved to Cloud" : "Saved (Guest Slot)"}
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Resume
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </button>
        </aside>
      </header>

      {/* Dual Independent Scrollable Workspace */}
      <article className="print-scroll-reset grid gap-6 lg:h-[calc(100vh-11.5rem)] lg:grid-cols-12">
        {/* LEFT COLUMN: INDEPENDENT SCROLLING EDITOR */}
        <section
          className={`no-print space-y-5 lg:col-span-5 lg:h-full lg:overflow-y-auto lg:pr-2 ${
            mobileTab === "preview" ? "hidden lg:block" : "block"
          }`}
        >
          {/* Contact & Headline Card */}
          <fieldset className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70">
            <legend className="px-1 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Header & Contact
            </legend>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Full Name
              </span>
              <input
                type="text"
                value={resume.fullName}
                onChange={(e) => updateField("fullName", e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-800 dark:bg-slate-950"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Target Headline
              </span>
              <input
                type="text"
                value={resume.headline}
                onChange={(e) => updateField("headline", e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-800 dark:bg-slate-950"
              />
            </label>
            <p className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Email
                </span>
                <input
                  type="text"
                  value={resume.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-800 dark:bg-slate-950"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Phone
                </span>
                <input
                  type="text"
                  value={resume.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-800 dark:bg-slate-950"
                />
              </label>
            </p>
            <p className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Location
                </span>
                <input
                  type="text"
                  value={resume.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-800 dark:bg-slate-950"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  LinkedIn / Portfolio
                </span>
                <input
                  type="text"
                  value={resume.linkedin || resume.portfolio}
                  onChange={(e) => updateField("linkedin", e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-800 dark:bg-slate-950"
                />
              </label>
            </p>
          </fieldset>

          {/* Summary Editor */}
          <fieldset className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70">
            <legend className="px-1 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Professional Summary
            </legend>
            <textarea
              rows={4}
              value={resume.summary}
              onChange={(e) => updateField("summary", e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm leading-relaxed dark:border-slate-800 dark:bg-slate-950"
            />
          </fieldset>

          {/* Skills Editor */}
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Skills ({resume.skills.length})
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Add skill (e.g. Next.js)"
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm dark:border-slate-800 dark:bg-slate-950"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {resume.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="text-slate-400 hover:text-rose-500"
                    aria-label={`Remove ${skill}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Work Experience & Employers Editor */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                <Briefcase className="h-3.5 w-3.5" />
                Work Experience ({resume.experience.length})
              </h3>
              <button
                type="button"
                onClick={handleAddEmployer}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Employer
              </button>
            </div>

            {resume.experience.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500 dark:border-slate-700">
                No employers added yet. Click &ldquo;+ Add Employer&rdquo; above
                to add your work history.
              </p>
            ) : (
              <div className="space-y-5">
                {resume.experience.map((exp, idx) => (
                  <div
                    key={idx}
                    className="space-y-3 rounded-xl border border-slate-200/90 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/50"
                  >
                    <div className="flex items-center justify-between border-b border-slate-200/80 pb-2 dark:border-slate-800">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Employer #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveEmployer(idx)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-slate-500">
                          Position / Job Title
                        </label>
                        <input
                          type="text"
                          value={exp.role}
                          onChange={(e) =>
                            handleUpdateEmployer(idx, "role", e.target.value)
                          }
                          placeholder="e.g. Frontend Engineer"
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-900"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-slate-500">
                          Employer Name
                        </label>
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) =>
                            handleUpdateEmployer(idx, "company", e.target.value)
                          }
                          placeholder="e.g. Acme Technologies"
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-900"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-slate-500">
                          Period of Work (Dates)
                        </label>
                        <input
                          type="text"
                          value={exp.duration}
                          onChange={(e) =>
                            handleUpdateEmployer(
                              idx,
                              "duration",
                              e.target.value,
                            )
                          }
                          placeholder="e.g. Jun 2022 – Present"
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-900"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-slate-500">
                          Location
                        </label>
                        <input
                          type="text"
                          value={exp.location}
                          onChange={(e) =>
                            handleUpdateEmployer(
                              idx,
                              "location",
                              e.target.value,
                            )
                          }
                          placeholder="e.g. Bengaluru, India"
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-900"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-500">
                        Work Experience & Achievements
                      </label>
                      <RichExperienceEditor
                        initialHtml={
                          exp.descriptionHtml ?? bulletsToHtml(exp.bullets)
                        }
                        onChange={(html) =>
                          handleUpdateEmployer(idx, "descriptionHtml", html)
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT COLUMN: LIVE ATS RESUME SHEET PREVIEW */}
        <div
          className={`lg:col-span-7 ${
            mobileTab === "edit" ? "hidden lg:block" : "block"
          }`}
        >
          <div className="print-only-sheet mx-auto rounded-2xl border border-slate-200 bg-white p-8 text-slate-900 shadow-sm sm:p-10">
            {/* Resume Header */}
            <div className="border-b-2 border-slate-900 pb-4 text-center">
              <h1 className="text-2xl font-bold uppercase tracking-wide text-slate-950">
                {resume.fullName || "Your Name"}
              </h1>
              {resume.headline && (
                <p className="mt-0.5 text-sm font-semibold text-indigo-700">
                  {resume.headline}
                </p>
              )}
              <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-slate-600">
                {resume.location && <span>{resume.location}</span>}
                {resume.phone && <span>• {resume.phone}</span>}
                {resume.email && <span>• {resume.email}</span>}
                {resume.linkedin && <span>• {resume.linkedin}</span>}
                {resume.portfolio && <span>• {resume.portfolio}</span>}
              </div>
            </div>

            {/* Summary */}
            {resume.summary && (
              <div className="mt-5">
                <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-900">
                  Professional Summary
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-800">
                  {resume.summary}
                </p>
              </div>
            )}

            {/* Skills */}
            {resume.skills.length > 0 && (
              <div className="mt-5">
                <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-900">
                  Technical Skills
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-800">
                  {resume.skills.join(" • ")}
                </p>
              </div>
            )}

            {/* Experience */}
            {resume.experience.length > 0 && (
              <div className="mt-5">
                <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-900">
                  Work Experience
                </h2>
                <div className="mt-3 space-y-4">
                  {resume.experience.map((exp, idx) => (
                    <div key={idx}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-sm font-bold text-slate-950">
                          {exp.role}{" "}
                          <span className="font-normal text-slate-700">
                            | {exp.company}{" "}
                            {exp.location ? `(${exp.location})` : ""}
                          </span>
                        </h3>
                        <span className="text-xs font-medium text-slate-600">
                          {exp.duration}
                        </span>
                      </div>
                      <div
                        className="resume-rich-content mt-1.5 text-xs leading-relaxed text-slate-800"
                        dangerouslySetInnerHTML={{
                          __html:
                            exp.descriptionHtml ?? bulletsToHtml(exp.bullets),
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Projects */}
            {resume.projects.length > 0 && (
              <div className="mt-5">
                <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-900">
                  Key Projects
                </h2>
                <div className="mt-3 space-y-3">
                  {resume.projects.map((proj, idx) => (
                    <div key={idx}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-sm font-bold text-slate-950">
                          {proj.name}
                        </h3>
                        {proj.techStack && (
                          <span className="text-xs italic text-slate-600">
                            {proj.techStack}
                          </span>
                        )}
                      </div>
                      <ul className="mt-1 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-800">
                        {proj.bullets.map((b, bIdx) => (
                          <li key={bIdx}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Education */}
            {resume.education.length > 0 && (
              <div className="mt-5">
                <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-900">
                  Education
                </h2>
                <div className="mt-2.5 space-y-1.5">
                  {resume.education.map((edu, idx) => (
                    <div
                      key={idx}
                      className="flex flex-wrap items-baseline justify-between gap-2 text-xs"
                    >
                      <span>
                        <strong className="font-bold text-slate-950">
                          {edu.degree}
                        </strong>{" "}
                        — {edu.institution}
                      </span>
                      <span className="text-slate-600">{edu.year}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </article>
    </section>
  );
}
