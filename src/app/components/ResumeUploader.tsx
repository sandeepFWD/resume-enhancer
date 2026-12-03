"use client";

import { useState, useRef } from "react";
import {
  UploadCloud,
  FileText,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  X,
} from "lucide-react";
import { extractTextFromFile } from "@/lib/extractText";

interface ResumeUploaderProps {
  onAnalyze: (data: {
    resumeText: string;
    jobDescription: string;
    fileName: string;
  }) => void;
  isLoading: boolean;
}

export function ResumeUploader({ onAnalyze, isLoading }: ResumeUploaderProps) {
  const [fileName, setFileName] = useState<string>("");
  const [resumeText, setResumeText] = useState<string>("");
  const [jobDescription, setJobDescription] = useState<string>("");
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setError("");
    setIsParsing(true);
    try {
      if (file.size > 5 * 1024 * 1024) {
        throw new Error("File size must be under 5MB.");
      }
      const extracted = await extractTextFromFile(file);
      setFileName(file.name);
      setResumeText(extracted);
    } catch (err) {
      setFileName("");
      setResumeText("");
      setError(err instanceof Error ? err.message : "Failed to parse file.");
    } finally {
      setIsParsing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const clearFile = () => {
    setFileName("");
    setResumeText("");
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeText) {
      setError("Please upload a valid PDF or DOCX resume first.");
      return;
    }
    onAnalyze({ resumeText, jobDescription: jobDescription.trim(), fileName });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-3xl space-y-6"
    >
      {/* File Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !fileName && fileInputRef.current?.click()}
        className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition ${
          isDragging
            ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20"
            : fileName
              ? "border-emerald-500/60 bg-emerald-50/30 dark:border-emerald-500/40 dark:bg-emerald-950/10"
              : "cursor-pointer border-slate-300 bg-white hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-indigo-500"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />

        {isParsing ? (
          <div className="space-y-2 py-4">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Extracting text from your resume...
            </p>
          </div>
        ) : fileName ? (
          <div className="flex w-full items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-left">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                  {fileName}
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {resumeText.split(/\s+/).length} words extracted successfully
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                clearFile();
              }}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              title="Remove file"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        ) : (
          <div className="space-y-3 py-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-400">
              <UploadCloud className="h-6 w-6" />
            </div>
            <div>
              <p className="text-base font-semibold text-slate-900 dark:text-white">
                Click to upload or drag and drop your resume
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Supports PDF and DOCX (Max 5MB) • Processed privately in your
                browser
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Error Alert */}
      {error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Optional Job Description Input */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/60">
        <div className="mb-2 flex items-center justify-between">
          <label
            htmlFor="jd-input"
            className="text-sm font-semibold text-slate-900 dark:text-white"
          >
            Target Job Description{" "}
            <span className="font-normal text-slate-500 dark:text-slate-400">
              (Optional)
            </span>
          </label>
          <span className="text-xs text-slate-400">
            Leave blank for a general ATS audit
          </span>
        </div>
        <textarea
          id="jd-input"
          rows={4}
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the job description here to check keyword match and tailor your ATS score..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-indigo-500 dark:focus:bg-slate-900"
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={!resumeText || isLoading || isParsing}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Sparkles className="h-4 w-4" />
        {isLoading ? "Analyzing Resume..." : "Check ATS Score"}
      </button>
    </form>
  );
}
