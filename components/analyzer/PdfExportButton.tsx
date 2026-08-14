"use client";

import React, { useState } from "react";
import { Download, Loader2, Check } from "lucide-react";
import { jsPDF } from "jspdf";

interface PdfExportButtonProps {
  resumeTitle: string;
  resumeText: string;
  skills: string[];
  atsScore: number;
}

export function PdfExportButton({
  resumeTitle,
  resumeText,
  skills,
  atsScore,
}: PdfExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const handleExport = () => {
    setIsExporting(true);

    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "pt",
        format: "letter",
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 40;
      const maxLineWidth = pageWidth - margin * 2;

      // Header Title
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(16);
      doc.setTextColor(20, 24, 33);
      doc.text(resumeTitle || "Professional Resume", margin, 50);

      // Subtitle / ATS Badge
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(100, 110, 130);
      doc.text(`ATS Optimization Score: ${atsScore}% | Generated via AI Career Workspace`, margin, 65);

      // Horizontal line
      doc.setDrawColor(200, 205, 215);
      doc.setLineWidth(0.75);
      doc.line(margin, 75, pageWidth - margin, 75);

      // Main Text Body
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(30, 35, 45);

      const splitText = doc.splitTextToSize(resumeText, maxLineWidth);
      let y = 95;

      for (let i = 0; i < splitText.length; i++) {
        if (y > doc.internal.pageSize.getHeight() - 40) {
          doc.addPage();
          y = 40;
        }

        const line = splitText[i];
        // Check if line is a header (all caps or starts with section)
        if (line.match(/^[A-Z\s]{4,}$/) || line.match(/^(SUMMARY|EXPERIENCE|EDUCATION|SKILLS|PROJECTS)/i)) {
          doc.setFont("Helvetica", "bold");
          doc.setTextColor(30, 41, 59);
          y += 6;
        } else {
          doc.setFont("Helvetica", "normal");
          doc.setTextColor(51, 65, 85);
        }

        doc.text(line, margin, y);
        y += 13;
      }

      const cleanFileName = (resumeTitle || "Optimized_Resume").replace(/[^a-zA-Z0-9_-]/g, "_");
      doc.save(`${cleanFileName}_ATS.pdf`);

      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2500);
    } catch (err) {
      console.error("PDF export exception:", err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 rounded-xl text-xs font-semibold text-slate-200 transition-colors shadow-sm disabled:opacity-50"
    >
      {isExporting ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
      ) : downloaded ? (
        <Check className="w-3.5 h-3.5 text-emerald-400" />
      ) : (
        <Download className="w-3.5 h-3.5 text-indigo-400" />
      )}
      <span>{downloaded ? "PDF Downloaded!" : "Export ATS PDF"}</span>
    </button>
  );
}
