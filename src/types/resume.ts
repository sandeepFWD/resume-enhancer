export interface AtsCategoryScore {
  name: string;
  score: number;
  feedback: string;
}

export interface AtsAnalysisResult {
  overallScore: number;
  isAtsFriendly: boolean;
  summary: string;
  categories: AtsCategoryScore[];
  strengths: string[];
  weaknesses: string[];
  missingKeywords: string[];
}

export interface ExperienceItem {
  role: string;
  company: string;
  location: string;
  duration: string;
  bullets: string[];
  descriptionHtml?: string;
}

export interface ProjectItem {
  name: string;
  techStack: string;
  bullets: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  year: string;
}

export interface EnhancedResumeData {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  portfolio: string;
  summary: string;
  skills: string[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  education: EducationItem[];
}
