"use client";

import { useState, useEffect, useCallback } from "react";
import { SignInButton, UserButton, useUser } from "@clerk/nextjs";
import {
  FileCheck2,
  AlertCircle,
  FolderOpen,
  Cloud,
  Trash2,
  LogIn,
  X,
} from "lucide-react";
import { ThemeToggle } from "./components/ThemeToggle";
import { ResumeUploader } from "./components/ResumeUploader";
import { AtsScoreDashboard } from "./components/AtsScoreDashboard";
import { ResumeEditorPreview } from "./components/ResumeEditorPreview";
import { AtsAnalysisResult, EnhancedResumeData } from "@/types/resume";

const GUEST_STORAGE_KEY = "resume_ats_guest_save_v1";

interface CloudResumeRecord {
  id: string;
  title: string;
  resume_data: EnhancedResumeData;
  updated_at: string;
}

export default function HomePage() {
  const { isSignedIn, isLoaded } = useUser();

  const [resumeText, setResumeText] = useState<string>("");
  const [jobDescription, setJobDescription] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [analysis, setAnalysis] = useState<AtsAnalysisResult | null>(null);

  const [enhancedResume, setEnhancedResume] = useState<EnhancedResumeData | null>(null);
  const [activeCloudId, setActiveCloudId] = useState<string | undefined>(undefined);

  const [savedGuestResume, setSavedGuestResume] = useState<EnhancedResumeData | null>(null);
  const [cloudResumes, setCloudResumes] = useState<CloudResumeRecord[]>([]);
  const [showSavedDrawer, setShowSavedDrawer] = useState<boolean>(false);

  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isEnhancing, setIsEnhancing] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  // Load guest resume from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(GUEST_STORAGE_KEY);
      if (raw) {
        setSavedGuestResume(JSON.parse(raw));
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  // Fetch cloud resumes when user is signed in
  const fetchCloudResumes = useCallback(async () => {
    if (!isSignedIn) {
      setCloudResumes([]);
      return;
    }
    try {
      const res = await fetch("/api/resumes");
      if (res.ok) {
        const data = await res.json();
        setCloudResumes(data.resumes || []);
      }
    } catch {
      // Ignore fetch failure silently
    }
  }, [isSignedIn]);

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      fetchCloudResumes();
    }
  }, [isLoaded, isSignedIn, fetchCloudResumes]);

  const handleAnalyze = async (data: {
    resumeText: string;
    jobDescription: string;
    fileName: string;
  }) => {
    setError("");
    setIsAnalyzing(true);
    setResumeText(data.resumeText);
    setJobDescription(data.jobDescription);
    setFileName(data.fileName);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText: data.resumeText,
          jobDescription: data.jobDescription,
        }),
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error || "Failed to analyze resume.");
      }

      setAnalysis(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleEnhanceClick = async () => {
    if (!resumeText || !analysis) return;
    setError("");
    setIsEnhancing(true);
    setActiveCloudId(undefined);

    try {
      const res = await fetch("/api/enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText,
          jobDescription,
          analysis,
        }),
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error || "Failed to enhance resume.");
      }

      setEnhancedResume(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Enhancement failed.");
    } finally {
      setIsEnhancing(false);
    }
  };

  // Unified Save Handler: Cloud DB if signed in, 1-slot localStorage if guest
  const handleSaveResume = async (data: EnhancedResumeData) => {
    if (isSignedIn) {
      try {
        const res = await fetch("/api/resumes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: activeCloudId,
            resumeData: data,
          }),
        });
        const result = await res.json();
        if (!res.ok) {
          throw new Error(result.error || "Cloud save failed.");
        }
        setActiveCloudId(result.resume.id);
        await fetchCloudResumes();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to save to cloud.");
      }
    } else {
      try {
        localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(data));
        setSavedGuestResume(data);
      } catch {
        setError("Could not save to browser storage.");
      }
    }
  };

  const handleDeleteCloudResume = async (id: string) => {
    try {
      const res = await fetch(`/api/resumes?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        if (activeCloudId === id) {
          setActiveCloudId(undefined);
        }
        await fetchCloudResumes();
      }
    } catch {
      setError("Failed to delete resume.");
    }
  };

  const handleReset = () => {
    setAnalysis(null);
    setEnhancedResume(null);
    setActiveCloudId(undefined);
    setResumeText("");
    setJobDescription("");
    setFileName("");
    setError("");
  };

  return (
    <div className="min-h-screen">
      {/* Top Navbar */}
      <header className="no-print border-b border-slate-200 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <FileCheck2 className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight">ResumeATS</span>
          </button>

          <aside className="flex items-center gap-3">
            {/* Saved Resumes Button (Cloud for Signed-in, 1-Slot Draft for Guests) */}
            {isSignedIn ? (
              <button
                type="button"
                onClick={() => setShowSavedDrawer(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-300"
              >
                <Cloud className="h-3.5 w-3.5" />
                My Resumes ({cloudResumes.length})
              </button>
            ) : (
              savedGuestResume &&
              !enhancedResume && (
                <button
                  type="button"
                  onClick={() => setEnhancedResume(savedGuestResume)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  Guest Draft ({savedGuestResume.fullName || "1/1"})
                </button>
              )
            )}

            <ThemeToggle />

            {/* Clerk Auth Controls */}
            {isLoaded &&
              (isSignedIn ? (
                <UserButton />
              ) : (
                <SignInButton mode="modal">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    Sign In
                  </button>
                </SignInButton>
              ))}
          </aside>
        </nav>
      </header>

      {/* Saved Cloud Resumes Modal */}
      {showSavedDrawer && isSignedIn && (
        <section className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <article className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <header className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h2 className="flex items-center gap-2 text-base font-bold">
                <Cloud className="h-4 w-4 text-indigo-500" />
                Your Saved Cloud Resumes
              </h2>
              <button
                type="button"
                onClick={() => setShowSavedDrawer(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            {cloudResumes.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No cloud resumes saved yet. Enhance a resume and click &ldquo;Save Resume&rdquo; to store unlimited versions here!
              </p>
            ) : (
              <ul className="mt-4 max-h-80 space-y-2.5 overflow-y-auto">
                {cloudResumes.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                  >
                    <p className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">
                        {item.title}
                      </span>
                      <span className="block text-xs text-slate-500">
                        Updated {new Date(item.updated_at).toLocaleDateString()}
                      </span>
                    </p>
                    <span className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEnhancedResume(item.resume_data);
                          setActiveCloudId(item.id);
                          setShowSavedDrawer(false);
                        }}
                        className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCloudResume(item.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                        title="Delete resume"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </article>
        </section>
      )}

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {error && (
          <aside
            role="alert"
            className="no-print mx-auto mb-6 flex max-w-3xl items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </aside>
        )}

        {enhancedResume ? (
          <ResumeEditorPreview
            initialData={enhancedResume}
            onBackToScore={() => setEnhancedResume(null)}
            onSaveGuest={handleSaveResume}
            isSignedIn={Boolean(isSignedIn)}
          />
        ) : !analysis ? (
          <section>
            <header className="mb-10 text-center">
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Is your resume{" "}
                <span className="text-indigo-600 dark:text-indigo-400">
                  ATS-friendly?
                </span>
              </h1>
              <p className="mx-auto mt-3 max-w-2xl text-base text-slate-600 dark:text-slate-400">
                Upload your PDF or DOCX resume to get an instant ATS compatibility
                score, actionable feedback, and an AI-enhanced version ready to
                edit and download.
              </p>
            </header>

            <ResumeUploader onAnalyze={handleAnalyze} isLoading={isAnalyzing} />
          </section>
        ) : (
          <AtsScoreDashboard
            analysis={analysis}
            fileName={fileName}
            onEnhanceClick={handleEnhanceClick}
            onReset={handleReset}
            isEnhancing={isEnhancing}
          />
        )}
      </main>
    </div>
  );
}
