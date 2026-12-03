import { jsPDF } from "jspdf";
import { EnhancedResumeData } from "@/types/resume";

function sanitizePdfText(text: string): string {
  return text
    .normalize("NFKC") // Converts full-width Unicode letters/spaces to standard ASCII
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[^\x20-\x7E\u2022]/g, " ") // Replaces any remaining non-ASCII glyph that breaks Helvetica kerning
    .replace(/\s+/g, " ")
    .trim();
}

function htmlToBullets(html?: string, fallbackBullets: string[] = []): string[] {
  if (!html) return fallbackBullets.map(sanitizePdfText);

  const liMatches = Array.from(html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi));
  if (liMatches.length > 0) {
    return liMatches
      .map((m) =>
        sanitizePdfText(
          m[1]
            .replace(/<[^>]+>/g, "")
            .replace(/&nbsp;/g, " ")
            .replace(/&amp;/g, "&")
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">")
        )
      )
      .filter(Boolean);
  }

  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>|<\/div>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .split("\n")
    .map((line) => sanitizePdfText(line))
    .filter(Boolean);
}

export function downloadResumePdf(resume: EnhancedResumeData) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 12;
  const marginY = 11;
  const maxWidth = pageWidth - marginX * 2;
  const lineHeight = 3.7;
  let y = marginY;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - marginY) {
      doc.addPage();
      y = marginY;
    }
  };

  // Renders wrapped lines individually so jsPDF never stretches character spacing
  const drawWrappedLines = (text: string, x: number, width: number, customLineHeight = lineHeight) => {
    const clean = sanitizePdfText(text);
    const lines: string[] = doc.splitTextToSize(clean, width);
    for (const line of lines) {
      ensureSpace(customLineHeight);
      doc.text(line, x, y, { align: "left", charSpace: 0 });
      y += customLineHeight;
    }
  };

  const addSectionHeader = (title: string) => {
    ensureSpace(10);
    y += 2.2;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(title.toUpperCase(), marginX, y);
    y += 1.4;
    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.3);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 3.8;
  };

  // --- HEADER ---
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text(
    sanitizePdfText(resume.fullName || "YOUR NAME").toUpperCase(),
    pageWidth / 2,
    y,
    { align: "center" }
  );
  y += 4.8;

  if (resume.headline) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(67, 56, 202);
    doc.text(sanitizePdfText(resume.headline), pageWidth / 2, y, { align: "center" });
    y += 4.2;
  }

  const contactParts = [
    resume.location,
    resume.phone,
    resume.email,
    resume.linkedin,
    resume.portfolio,
  ]
    .filter(Boolean)
    .map(sanitizePdfText);

  if (contactParts.length > 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    const contactLines: string[] = doc.splitTextToSize(
      contactParts.join("  •  "),
      maxWidth - 2
    );    for (const cLine of contactLines) {
      doc.text(cLine, pageWidth / 2, y, { align: "center" });
      y += 3.6;
    }
    y += 1;
  }

  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.5);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 2.5;

  // --- SUMMARY ---
  if (resume.summary) {
    addSectionHeader("Professional Summary");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.8);
    doc.setTextColor(30, 41, 59);
    drawWrappedLines(resume.summary, marginX, maxWidth);
    y += 1;
  }

  // --- SKILLS ---
  if (resume.skills.length > 0) {
    addSectionHeader("Technical Skills");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.8);
    doc.setTextColor(30, 41, 59);
    drawWrappedLines(resume.skills.join("  •  "), marginX, maxWidth - 2);
    y += 1;
  }

  // --- WORK EXPERIENCE ---
  if (resume.experience.length > 0) {
    addSectionHeader("Work Experience");
    for (const exp of resume.experience) {
      ensureSpace(10);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.2);
      doc.setTextColor(15, 23, 42);
      const roleCompany = sanitizePdfText(
        `${exp.role}  |  ${exp.company}${exp.location ? ` (${exp.location})` : ""}`
      );
      doc.text(roleCompany, marginX, y);

      if (exp.duration) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(71, 85, 105);
        doc.text(sanitizePdfText(exp.duration), pageWidth - marginX, y, {
          align: "right",
        });
      }
      y += 4;

      const bullets = htmlToBullets(exp.descriptionHtml, exp.bullets);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.7);
      doc.setTextColor(30, 41, 59);

      for (const b of bullets) {
        ensureSpace(lineHeight);
        doc.text("-", marginX + 1.5, y);
        drawWrappedLines(b, marginX + 5, maxWidth - 5);
        y += 0.6;
      }
      y += 1.2;
    }
  }

  // --- KEY PROJECTS ---
  if (resume.projects.length > 0) {
    addSectionHeader("Key Projects");
    for (const proj of resume.projects) {
      ensureSpace(10);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.2);
      doc.setTextColor(15, 23, 42);
      doc.text(sanitizePdfText(proj.name), marginX, y);

      if (proj.techStack) {
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8.5);
        doc.setTextColor(71, 85, 105);
        doc.text(sanitizePdfText(proj.techStack), pageWidth - marginX, y, {
          align: "right",
        });
      }
      y += 4;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.7);
      doc.setTextColor(30, 41, 59);

      for (const b of proj.bullets) {
        ensureSpace(lineHeight);
        doc.text("-", marginX + 1.5, y);
        drawWrappedLines(b, marginX + 5, maxWidth - 5);
        y += 0.6;
      }
      y += 1.2;
    }
  }

  // --- EDUCATION ---
  if (resume.education.length > 0) {
    addSectionHeader("Education");
    for (const edu of resume.education) {
      ensureSpace(6);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.8);
      doc.setTextColor(15, 23, 42);
      doc.text(
        sanitizePdfText(`${edu.degree} - ${edu.institution}`),
        marginX,
        y
      );

      if (edu.year) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(71, 85, 105);
        doc.text(sanitizePdfText(edu.year), pageWidth - marginX, y, {
          align: "right",
        });
      }
      y += 4.2;
    }
  }

  const safeName = (resume.fullName || "Enhanced_Resume")
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "_");
  doc.save(`${safeName}_ATS_Resume.pdf`);
}
