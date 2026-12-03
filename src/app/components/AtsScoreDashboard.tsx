"use client";

import {
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  RotateCcw,
  Tag,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { AtsAnalysisResult } from "@/types/resume";

interface AtsScoreDashboardProps {
  analysis: AtsAnalysisResult;
  fileName: string;
  onEnhanceClick: () => void;
  onReset: () => void;
  isEnhancing?: boolean;
}

export function AtsScoreDashboard({
  analysis,
  fileName,
  onEnhanceClick,
  onReset,
  isEnhancing = false,
}: AtsScoreDashboardProps) {
  const score = Math.max(0, Math.min(100, analysis.overallScore));

  // Color logic: <= 50 Red, 51-65 Yellow, > 65 Green
  const getScoreTheme = (val: number) => {
    if (val <= 50) {
      return {
        strokeClass: "text-red-500",
        textClass: "text-red-600 dark:text-red-400",
        badgeClass:
          "bg-red-100 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-900",
        label: "Not ATS-Friendly",
        Icon: ShieldAlert,
      };
    }
    if (val <= 65) {
      return {
        strokeClass: "text-yellow-500",
        textClass: "text-yellow-600 dark:text-yellow-400",
        badgeClass:
          "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-950/60 dark:text-yellow-300 dark:border-yellow-900",
        label: "Needs Optimization",
        Icon: AlertTriangle,
      };
    }
    return {
      strokeClass: "text-emerald-500",
      textClass: "text-emerald-600 dark:text-emerald-400",
      badgeClass:
        "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900",
      label: "ATS-Friendly",
      Icon: ShieldCheck,
    };
  };

  const theme = getScoreTheme(score);
  const StatusIcon = theme.Icon;

  // SVG Circle Math
  const size = 168;
  const strokeWidth = 14;
  const center = size / 2;
  const radius = center - strokeWidth;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      {/* Top Score Overview Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-col items-center gap-8 md:flex-row">
          {/* Circular Score Ring */}
          <div className="relative flex shrink-0 items-center justify-center">
            <svg width={size} height={size} className="-rotate-90 transform">
              {/* Background Track */}
              <circle
                cx={center}
                cy={center}
                r={radius}
                fill="transparent"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                className="text-slate-200 dark:text-slate-800"
              />
              {/* Colored Progress Ring */}
              <circle
                cx={center}
                cy={center}
                r={radius}
                fill="transparent"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className={`${theme.strokeClass} transition-all duration-700 ease-out`}
              />
            </svg>
            {/* Center Score Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                className={`text-4xl font-extrabold tracking-tight ${theme.textClass}`}
              >
                {score}%
              </span>
              <span className="mt-0.5 text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                ATS Score
              </span>
            </div>
          </div>

          {/* Executive Summary & Status */}
          <div className="flex-1 space-y-3 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2.5 md:justify-start">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${theme.badgeClass}`}
              >
                <StatusIcon className="h-3.5 w-3.5" />
                {theme.label}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Analyzed:{" "}
                <strong className="font-medium text-slate-700 dark:text-slate-300">
                  {fileName}
                </strong>
              </span>
            </div>

            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {score <= 50
                ? "Your resume is likely to be filtered out by ATS bots."
                : score <= 65
                ? "Your resume passes basic parsing, but misses key ranking signals."
                : "Your resume is well-structured for ATS, with room to sharpen impact."}
            </h2>

            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {analysis.summary}
            </p>
          </div>
        </div>

        {/* Category Sub-Scores */}
        <div className="mt-8 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3 dark:border-slate-800">
          {analysis.categories.map((cat) => {
            const catTheme = getScoreTheme(cat.score);
            return (
              <div
                key={cat.name}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {cat.name}
                  </span>
                  <span className={`text-sm font-bold ${catTheme.textClass}`}>
                    {cat.score}%
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {cat.feedback}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Prompt Banner: Ask User to Enhance Resume */}
      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/80 p-6 sm:flex-row dark:border-indigo-900/60 dark:bg-indigo-950/30">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Want AI to enhance your resume and fix these issues?
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            We will rewrite weak bullet points, weave in missing keywords, and
            format a clean, editable ATS-ready resume.
          </p>
        </div>
        <div className="flex w-full shrink-0 flex-wrap items-center gap-3 sm:w-auto">
          <button
            type="button"
            onClick={onReset}
            disabled={isEnhancing}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 sm:flex-initial dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
            New Resume
          </button>
          <button
            type="button"
            onClick={onEnhanceClick}
            disabled={isEnhancing}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60 sm:flex-initial"
          >
            <Sparkles className="h-4 w-4" />
            {isEnhancing ? "Enhancing Resume..." : "Yes, Enhance Resume"}
          </button>
        </div>
      </div>

      {/* Strengths & Weaknesses Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Strengths */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
          <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            What Works Well
          </h3>
          <ul className="mt-4 space-y-3">
            {analysis.strengths.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Weaknesses / Red Flags */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
          <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            <AlertTriangle className="h-4 w-4" />
            Issues Hurting Your Score
          </h3>
          <ul className="mt-4 space-y-3">
            {analysis.weaknesses.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

            {/* Missing Keywords */}
      {analysis.missingKeywords.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
          <header className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            <Tag className="h-4 w-4" />
            <span>Recommended Keywords to Add</span>
          </header>
          <ul className="mt-4 flex flex-wrap gap-2">
            {analysis.missingKeywords.map((kw, idx) => (
              <li
                key={idx}
                className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-300"
              >
                + {kw}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

